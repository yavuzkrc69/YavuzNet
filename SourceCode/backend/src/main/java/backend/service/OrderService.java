package backend.service;

import backend.dto.CreateOrderRequest;
import backend.dto.OrderResponse;
import backend.entity.HostingPlan;
import backend.entity.Order;
import backend.entity.Role;
import backend.entity.User;
import backend.exception.BadRequestException;
import backend.exception.ResourceNotFoundException;
import backend.repository.HostingPlanRepository;
import backend.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final HostingPlanRepository hostingPlanRepository;
    private final UserService userService;

    // Gerçek Windows Server 2022 VDS ayarları (Güvenlik için boş bırakılabilir / Ortam değişkeninden gelir)
    @Value("${live.vds.ip:}")
    private String liveVdsIp;

    @Value("${live.vds.rdp.port:3389}")
    private String liveVdsRdpPort;

    @Value("${live.vds.agent.url:}")
    private String liveVdsAgentUrl;

    @Value("${live.vds.agent.key:}")
    private String liveVdsAgentKey;

    private final Random random = new Random();

    @Transactional
    public OrderResponse createOrder(String firebaseUid, CreateOrderRequest request) {
        User user = userService.getCurrentUser(firebaseUid);
        HostingPlan plan = hostingPlanRepository.findById(request.getHostingPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Satın alınmak istenen paket bulunamadı."));

        if (plan.getStock() < request.getQuantity()) {
            throw new BadRequestException("Yeterli sunucu kapasitesi (stok) yok! Kalan stok: " + plan.getStock());
        }

        // Stoğu düşür
        plan.setStock(plan.getStock() - request.getQuantity());
        hostingPlanRepository.save(plan);

        // Toplam tutarı hesapla
        BigDecimal totalPrice = plan.getPrice().multiply(BigDecimal.valueOf(request.getQuantity()));

        // Satın alınan her adet sunucu için ayrı IP adresi ata
        List<String> ipList = new ArrayList<>();
        for (int i = 0; i < request.getQuantity(); i++) {
            String ip;
            if (i == 0 && plan.isLiveDemoEnabled() && liveVdsIp != null && !liveVdsIp.isBlank()) {
                ip = liveVdsIp;
            } else {
                do {
                    ip = String.format("185.124.%d.%d", 10 + random.nextInt(200), 10 + random.nextInt(230));
                } while (ipList.contains(ip));
            }
            ipList.add(ip);
        }
        String assignedIp = String.join(",", ipList);

        Order order = Order.builder()
                .user(user)
                .hostingPlan(plan)
                .quantity(request.getQuantity())
                .totalPrice(totalPrice)
                .assignedIp(assignedIp)
                .status("ACTIVE")
                .build();

        return toResponse(orderRepository.save(order));
    }

    public List<OrderResponse> getMyOrders(String firebaseUid) {
        User user = userService.getCurrentUser(firebaseUid);
        return orderRepository.findByUserIdOrderByOrderDateDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public OrderResponse cancelServiceInstance(String firebaseUid, Long orderId, int instanceIndex) {
        Order order = getAuthorizedOrder(firebaseUid, orderId);
        if ("CANCELLED".equalsIgnoreCase(order.getStatus())) {
            throw new BadRequestException("Bu hizmet zaten iptal edilmiş.");
        }

        List<String> ips = resolveAssignedIps(order);
        int idx = Math.max(0, Math.min(instanceIndex, ips.size() - 1));

        HostingPlan plan = order.getHostingPlan();
        plan.setStock(plan.getStock() + 1);
        hostingPlanRepository.save(plan);

        if (ips.size() <= 1) {
            order.setStatus("CANCELLED");
        } else {
            ips.remove(idx);
            order.setAssignedIp(String.join(",", ips));
            order.setQuantity(ips.size());
            order.setTotalPrice(plan.getPrice().multiply(BigDecimal.valueOf(ips.size())));
        }

        return toResponse(orderRepository.save(order));
    }

    public String getServerTelemetryJson(String firebaseUid, Long orderId, int instanceIndex) {
        Order order = getAuthorizedOrder(firebaseUid, orderId);
        List<String> ips = resolveAssignedIps(order);
        int idx = Math.max(0, Math.min(instanceIndex, ips.size() - 1));
        String targetIp = ips.get(idx);

        // Eğer canlı VDS paketinin ilk sunucusu ise ve VDS ajan URL'si tanımlıysa gerçek veriyi çek
        if (idx == 0
                && order.getHostingPlan().isLiveDemoEnabled()
                && liveVdsAgentUrl != null && !liveVdsAgentUrl.isBlank()) {
            try {
                HttpClient client = HttpClient.newBuilder()
                        .connectTimeout(Duration.ofSeconds(2))
                        .build();

                HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                        .uri(URI.create(liveVdsAgentUrl))
                        .timeout(Duration.ofSeconds(3))
                        .GET();

                if (liveVdsAgentKey != null && !liveVdsAgentKey.isBlank()) {
                    reqBuilder.header("X-API-Key", liveVdsAgentKey);
                }

                HttpResponse<String> response = client.send(reqBuilder.build(), HttpResponse.BodyHandlers.ofString());
                if (response.statusCode() == 200) {
                    return response.body();
                }
            } catch (Exception ignored) {
                // Canlı VDS geçici olarak erişilemezse sistem çökmez, aşağıda simülasyona düşer
            }
        }

        // Simülasyon verisi (Locale.US sayesinde ondalık noktaları JSON'a uygun olur)
        double cpu = 12.0 + (random.nextDouble() * 30.0);
        double ram = 35.0 + (random.nextDouble() * 25.0);
        double disk = 28.0 + (random.nextDouble() * 15.0);
        double downloadMbps = 6.0 + (random.nextDouble() * 38.0);
        double uploadMbps = 2.0 + (random.nextDouble() * 14.0);
        String category = order.getHostingPlan().getCategory();
        String osName = order.getHostingPlan().isLiveDemoEnabled()
                ? "Windows Server 2022 Standard"
                : ("VGPU".equalsIgnoreCase(category) ? "Ubuntu 24.04 LTS + CUDA 12.6"
                : ("VDS".equalsIgnoreCase(category) ? "Ubuntu 24.04 LTS" : "CloudLinux OS 9"));

        String uptimeStr = "0 dk";
        if (order.getOrderDate() != null) {
            long totalSec = Math.max(0, Duration.between(order.getOrderDate(), LocalDateTime.now()).getSeconds());
            long days = totalSec / 86400;
            long hours = (totalSec % 86400) / 3600;
            long mins = (totalSec % 3600) / 60;
            uptimeStr = days > 0
                    ? String.format("%d gün %d sa %d dk", days, hours, mins)
                    : (hours > 0 ? String.format("%d sa %d dk", hours, mins) : String.format("%d dk", mins));
        }

        return String.format(Locale.US,
                "{\"live\":false,\"status\":\"ONLINE\",\"osName\":\"%s\",\"ipAddress\":\"%s\",\"cpuUsage\":%.1f,\"ramUsage\":%.1f,\"diskUsage\":%.1f,\"downloadMbps\":%.1f,\"uploadMbps\":%.1f,\"uptime\":\"%s\"}",
                osName, targetIp, cpu, ram, disk, downloadMbps, uploadMbps, uptimeStr);
    }

    public String generateRdpFileContent(String firebaseUid, Long orderId, int instanceIndex) {
        Order order = getAuthorizedOrder(firebaseUid, orderId);
        List<String> ips = resolveAssignedIps(order);
        int idx = Math.max(0, Math.min(instanceIndex, ips.size() - 1));
        String targetIp = ips.get(idx);

        String targetHost = (idx == 0 && order.getHostingPlan().isLiveDemoEnabled() && liveVdsIp != null && !liveVdsIp.isBlank())
                ? liveVdsIp + ":" + liveVdsRdpPort
                : targetIp + ":3389";

        return "full address:s:" + targetHost + "\r\n"
                + "username:s:Administrator\r\n"
                + "prompt for credentials:i:1\r\n"
                + "screen mode id:i:2\r\n"
                + "desktopwidth:i:1280\r\n"
                + "desktopheight:i:720\r\n";
    }

    private List<String> resolveAssignedIps(Order order) {
        List<String> ips = new ArrayList<>();
        if (order.getAssignedIp() != null && !order.getAssignedIp().isBlank()) {
            Arrays.stream(order.getAssignedIp().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .forEach(ips::add);
        }

        // Eski çoklu sipariş kayıtları için eksik IP'leri deterministik olarak tamamla
        int qty = order.getQuantity() != null ? order.getQuantity() : 1;
        long seedBase = order.getId() != null ? order.getId() : 1L;
        int offset = 0;
        while (ips.size() < qty) {
            int octet3 = (int) ((seedBase * 17 + offset * 31) % 200) + 10;
            int octet4 = (int) ((seedBase * 29 + offset * 43) % 220) + 10;
            String candidate = String.format("185.124.%d.%d", octet3, octet4);
            if (!ips.contains(candidate)) {
                ips.add(candidate);
            }
            offset++;
        }
        return ips;
    }

    private Order getAuthorizedOrder(String firebaseUid, Long orderId) {
        User user = userService.getCurrentUser(firebaseUid);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Sipariş bulunamadı: ID " + orderId));

        if (!order.getUser().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new BadRequestException("Bu sunucu kaydına erişim yetkiniz yok.");
        }
        return order;
    }

    private OrderResponse toResponse(Order order) {
        HostingPlan plan = order.getHostingPlan();
        List<String> ips = resolveAssignedIps(order);
        return OrderResponse.builder()
                .id(order.getId())
                .hostingPlanId(plan.getId())
                .planName(plan.getName())
                .category(plan.getCategory())
                .cpu(plan.getCpu())
                .ram(plan.getRam())
                .storage(plan.getStorage())
                .location(plan.getLocation())
                .quantity(order.getQuantity())
                .totalPrice(order.getTotalPrice())
                .orderDate(order.getOrderDate())
                .assignedIp(ips.isEmpty() ? "" : ips.get(0))
                .assignedIps(ips)
                .status(order.getStatus())
                .liveDemoEnabled(plan.isLiveDemoEnabled())
                .build();
    }
}