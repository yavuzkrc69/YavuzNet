package backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "hosting_plans")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HostingPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category; // Örn: VDS, WEB_HOSTING, GAME_SERVER

    @Column(nullable = false)
    private String cpu; // Örn: 4 vCPU

    @Column(nullable = false)
    private String ram; // Örn: 8 GB DDR4

    @Column(nullable = false)
    private String storage; // Örn: 120 GB NVMe SSD

    @Column(nullable = false)
    private String location; // Örn: İstanbul, TR

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer stock; // Kalan sunucu / slot kapasitesi

    @Column(columnDefinition = "TEXT")
    private String description;

    // Canlı Windows Server 2022 VDS demomuz için özel işaretleyici
    @Builder.Default
    @Column(name = "live_demo_enabled", nullable = false)
    private boolean liveDemoEnabled = false;

    @Column(name = "display_order")
    private Integer displayOrder;
}