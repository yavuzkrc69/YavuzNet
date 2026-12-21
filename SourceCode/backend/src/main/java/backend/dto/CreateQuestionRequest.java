package backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateQuestionRequest {
    @NotNull(message = "Paket ID gereklidir")
    private Long hostingPlanId;

    @NotBlank(message = "Soru metni boş olamaz")
    private String questionText;
}