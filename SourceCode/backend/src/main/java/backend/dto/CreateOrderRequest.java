package backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateOrderRequest {
    @NotNull(message = "Paket ID gereklidir")
    private Long hostingPlanId;

    @NotNull(message = "Adet gereklidir")
    @Min(value = 1, message = "En az 1 adet satın alabilirsiniz")
    private Integer quantity;
}