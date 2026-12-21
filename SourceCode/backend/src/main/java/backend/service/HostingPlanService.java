package backend.service;

import backend.dto.CreatePlanRequest;
import backend.dto.HostingPlanResponse;
import backend.entity.HostingPlan;
import backend.exception.BadRequestException;
import backend.exception.ResourceNotFoundException;
import backend.repository.HostingPlanRepository;
import backend.repository.OrderRepository;
import backend.repository.ProductQuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HostingPlanService {

    private static final Comparator<HostingPlan> PLAN_ORDER_COMPARATOR =
            Comparator.comparing((HostingPlan p) -> p.getDisplayOrder() != null ? p.getDisplayOrder() : Integer.MAX_VALUE)
                    .thenComparing(HostingPlan::getId);

    private final HostingPlanRepository hostingPlanRepository;
    private final OrderRepository orderRepository;
    private final ProductQuestionRepository productQuestionRepository;

    public List<HostingPlanResponse> getAllPlans(String category) {
        List<HostingPlan> plans = (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category))
                ? hostingPlanRepository.findByCategoryIgnoreCase(category)
                : hostingPlanRepository.findAll();

        return plans.stream()
                .sorted(PLAN_ORDER_COMPARATOR)
                .map(this::toResponse)
                .toList();
    }

    public HostingPlanResponse getPlanById(Long id) {
        HostingPlan plan = hostingPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hosting paketi bulunamadı: ID " + id));
        return toResponse(plan);
    }

    public HostingPlanResponse createPlan(CreatePlanRequest request) {
        int nextOrder = hostingPlanRepository.findAll().stream()
                .map(HostingPlan::getDisplayOrder)
                .filter(order -> order != null)
                .mapToInt(Integer::intValue)
                .max()
                .orElse((int) hostingPlanRepository.count()) + 1;

        HostingPlan plan = HostingPlan.builder()
                .name(request.getName())
                .category(request.getCategory().toUpperCase())
                .cpu(request.getCpu())
                .ram(request.getRam())
                .storage(request.getStorage())
                .location(request.getLocation())
                .price(request.getPrice())
                .stock(request.getStock())
                .description(request.getDescription())
                .liveDemoEnabled(request.isLiveDemoEnabled())
                .displayOrder(nextOrder)
                .build();

        return toResponse(hostingPlanRepository.save(plan));
    }

    public HostingPlanResponse updateStock(Long id, Integer newStock) {
        HostingPlan plan = hostingPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hosting paketi bulunamadı: ID " + id));
        plan.setStock(newStock);
        return toResponse(hostingPlanRepository.save(plan));
    }

    public HostingPlanResponse updatePlan(Long id, CreatePlanRequest request) {
        HostingPlan plan = hostingPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hosting paketi bulunamadı: ID " + id));
        plan.setName(request.getName());
        plan.setCategory(request.getCategory().toUpperCase());
        plan.setCpu(request.getCpu());
        plan.setRam(request.getRam());
        plan.setStorage(request.getStorage());
        plan.setLocation(request.getLocation());
        plan.setPrice(request.getPrice());
        plan.setStock(request.getStock());
        plan.setDescription(request.getDescription());
        // liveDemoEnabled korunur, yanlışlıkla ezilmez
        return toResponse(hostingPlanRepository.save(plan));
    }

    @Transactional
    public List<HostingPlanResponse> reorderPlans(List<Long> orderedIds) {
        List<HostingPlan> allPlans = hostingPlanRepository.findAll();
        Map<Long, HostingPlan> planMap = allPlans.stream()
                .collect(Collectors.toMap(HostingPlan::getId, p -> p));

        int order = 1;
        for (Long id : orderedIds) {
            HostingPlan plan = planMap.remove(id);
            if (plan != null) {
                plan.setDisplayOrder(order++);
            }
        }
        // Listede yer almayan kalan paketleri mevcut sırayla sona ekle
        List<HostingPlan> remaining = planMap.values().stream()
                .sorted(PLAN_ORDER_COMPARATOR)
                .toList();
        for (HostingPlan plan : remaining) {
            plan.setDisplayOrder(order++);
        }

        hostingPlanRepository.saveAll(allPlans);
        return allPlans.stream()
                .sorted(PLAN_ORDER_COMPARATOR)
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public void deletePlan(Long id) {
        HostingPlan plan = hostingPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hosting paketi bulunamadı: ID " + id));
        if (orderRepository.existsByHostingPlanId(id)) {
            throw new BadRequestException("Bu pakete ait geçmiş siparişler bulunduğu için silinemez. Bunun yerine stoğunu 0 yapabilirsiniz.");
        }
        productQuestionRepository.deleteByHostingPlanId(id);
        hostingPlanRepository.delete(plan);
    }

    private HostingPlanResponse toResponse(HostingPlan plan) {
        return HostingPlanResponse.builder()
                .id(plan.getId())
                .name(plan.getName())
                .category(plan.getCategory())
                .cpu(plan.getCpu())
                .ram(plan.getRam())
                .storage(plan.getStorage())
                .location(plan.getLocation())
                .price(plan.getPrice())
                .stock(plan.getStock())
                .description(plan.getDescription())
                .liveDemoEnabled(plan.isLiveDemoEnabled())
                .displayOrder(plan.getDisplayOrder())
                .build();
    }
}