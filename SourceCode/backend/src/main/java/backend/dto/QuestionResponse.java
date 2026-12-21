package backend.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class QuestionResponse {
    private Long id;
    private Long hostingPlanId;
    private String planName;
    private String userName;
    private String userEmail;
    private String questionText;
    private String answerText;
    private LocalDateTime askedAt;
    private LocalDateTime answeredAt;
    private boolean answered;
}