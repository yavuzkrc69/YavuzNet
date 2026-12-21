package backend.repository;

import backend.entity.HostingPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HostingPlanRepository extends JpaRepository<HostingPlan, Long> {
    List<HostingPlan> findByCategoryIgnoreCase(String category);
}