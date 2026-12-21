package backend.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class CreatePlanRequest {
    @NotBlank(message = "Paket adı boş olamaz")
    private String name;

    @NotBlank(message = "Kategori boş olamaz")
    private String category;

    @NotBlank(message = "CPU bilgisi boş olamaz")
    private String cpu;

    @NotBlank(message = "RAM bilgisi boş olamaz")
    private String ram;

    @NotBlank(message = "Depolama bilgisi boş olamaz")
    private String storage;

    @NotBlank(message = "Lokasyon boş olamaz")
    private String location;

    @NotNull(message = "Fiyat boş olamaz")
    @DecimalMin(value = "0.01", message = "Fiyat 0'dan büyük olmalıdır")
    private BigDecimal price;

    @NotNull(message = "Stok boş olamaz")
    @Min(value = 0, message = "Stok 0'dan küçük olamaz")
    private Integer stock;

    private String description;
    private boolean liveDemoEnabled;
}