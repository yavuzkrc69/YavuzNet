package backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateStockRequest {
    @NotNull(message = "Stok miktarı gereklidir")
    @Min(value = 0, message = "Stok 0'dan küçük olamaz")
    private Integer stock;
}