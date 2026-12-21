package backend.repository;

import backend.entity.ProductQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductQuestionRepository extends JpaRepository<ProductQuestion, Long> {
    List<ProductQuestion> findByHostingPlanIdOrderByAskedAtDesc(Long hostingPlanId);
    List<ProductQuestion> findAllByOrderByAskedAtDesc();
    void deleteByHostingPlanId(Long hostingPlanId);
}