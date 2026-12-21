package backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AnswerQuestionRequest {
    @NotBlank(message = "Cevap metni boş olamaz")
    private String answerText;
}