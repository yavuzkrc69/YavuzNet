package backend.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class HostingPlanResponse {
    private Long id;
    private String name;
    private String category;
    private String cpu;
    private String ram;
    private String storage;
    private String location;
    private BigDecimal price;
    private Integer stock;
    private String description;
    private boolean liveDemoEnabled;
    private Integer displayOrder;
}