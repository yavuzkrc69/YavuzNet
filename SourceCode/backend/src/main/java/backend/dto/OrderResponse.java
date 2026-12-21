package backend.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class OrderResponse {
    private Long id;
    private Long hostingPlanId;
    private String planName;
    private String category;
    private String cpu;
    private String ram;
    private String storage;
    private String location;
    private Integer quantity;
    private BigDecimal totalPrice;
    private LocalDateTime orderDate;
    private String assignedIp;
    private List<String> assignedIps;
    private String status;
    private boolean liveDemoEnabled;
}