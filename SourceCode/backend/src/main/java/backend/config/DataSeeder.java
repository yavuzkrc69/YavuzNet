package backend.config;

import backend.entity.HostingPlan;
import backend.repository.HostingPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final HostingPlanRepository hostingPlanRepository;

    @Override
    public void run(String... args) {
        if (hostingPlanRepository.count() == 0) {
            List<HostingPlan> plans = List.of(
                    HostingPlan.builder()
                            .name("Web Starter SSD")
                            .category("WEB_HOSTING")
                            .cpu("1 vCPU")
                            .ram("2 GB DDR4")
                            .storage("25 GB NVMe SSD")
                            .location("İstanbul, TR")
                            .price(new BigDecimal("49.90"))
                            .stock(25)
                            .description("Kişisel web siteleri, bloglar ve kurumsal tanıtım sayfaları için ücretsiz SSL destekli hızlı web hosting.")
                            .liveDemoEnabled(false)
                            .build(),
                    HostingPlan.builder()
                            .name("Web Business Pro")
                            .category("WEB_HOSTING")
                            .cpu("2 vCPU")
                            .ram("4 GB DDR4")
                            .storage("75 GB NVMe SSD")
                            .location("İstanbul, TR")
                            .price(new BigDecimal("119.90"))
                            .stock(18)
                            .description("Yüksek trafikli e-ticaret ve kurumsal uygulamalar için LiteSpeed destekli performans paketi.")
                            .liveDemoEnabled(false)
                            .build(),
                    HostingPlan.builder()
                            .name("VDS-3 Linux Cloud")
                            .category("VDS")
                            .cpu("4 vCPU (Ryzen 9)")
                            .ram("8 GB DDR4")
                            .storage("100 GB NVMe SSD")
                            .location("Frankfurt, DE")
                            .price(new BigDecimal("249.90"))
                            .stock(12)
                            .description("Ubuntu/Debian işletim sistemi, tam root erişimi, Docker ve mikroservis projeleri için optimize sanal sunucu.")
                            .liveDemoEnabled(false)
                            .build(),
                    HostingPlan.builder()
                            .name("VDS-5 Enterprise (Windows Server 2022)")
                            .category("VDS")
                            .cpu("6 vCPU (Xeon Gold)")
                            .ram("16 GB ECC RAM")
                            .storage("200 GB NVMe SSD")
                            .location("İstanbul, TR")
                            .price(new BigDecimal("499.90"))
                            .stock(5)
                            .description("Gerçek zamanlı telemetri ve tek tıkla Uzak Masaüstü (RDP) erişimine sahip kurumsal Windows Server 2022 VDS sunucusu.")
                            .liveDemoEnabled(true)
                            .build(),
                    HostingPlan.builder()
                            .name("GameHost Minecraft Pro")
                            .category("GAME_SERVER")
                            .cpu("4 vCPU (5.2 GHz)")
                            .ram("12 GB DDR5")
                            .storage("80 GB NVMe SSD")
                            .location("İstanbul, TR")
                            .price(new BigDecimal("299.90"))
                            .stock(9)
                            .description("Düşük ping, gelişmiş DDoS koruması ve anlık mod paketi kurulumu ile kesintisiz oyun sunucusu.")
                            .liveDemoEnabled(false)
                            .build(),
                    HostingPlan.builder()
                            .name("GameHost CS2 / Valorant Özel")
                            .category("GAME_SERVER")
                            .cpu("6 vCPU (5.4 GHz)")
                            .ram("16 GB DDR5")
                            .storage("120 GB NVMe SSD")
                            .location("Frankfurt, DE")
                            .price(new BigDecimal("379.90"))
                            .stock(6)
                            .description("128-tick yüksek performanslı turnuva ve topluluk oyun sunucusu, %99.9 uptime garantisi.")
                            .liveDemoEnabled(false)
                            .build()
            );
            hostingPlanRepository.saveAll(plans);
            System.out.println("Örnek hosting paketleri veritabanına eklendi!");
        }

        if (hostingPlanRepository.findByCategoryIgnoreCase("VGPU").isEmpty()) {
            List<HostingPlan> vgpuPlans = List.of(
                    HostingPlan.builder()
                            .name("vGPU AI Starter (RTX 4090)")
                            .category("VGPU")
                            .cpu("8 vCPU (EPYC)")
                            .ram("32 GB DDR5")
                            .storage("250 GB NVMe SSD")
                            .location("Frankfurt, DE")
                            .price(new BigDecimal("899.90"))
                            .stock(7)
                            .description("Yapay zeka eğitimi, 3D render ve CUDA uygulamaları için 24 GB VRAM destekli RTX 4090 vGPU sunucu.")
                            .liveDemoEnabled(false)
                            .build(),
                    HostingPlan.builder()
                            .name("vGPU Enterprise (NVIDIA A100)")
                            .category("VGPU")
                            .cpu("16 vCPU (EPYC)")
                            .ram("64 GB ECC RAM")
                            .storage("500 GB NVMe SSD")
                            .location("Frankfurt, DE")
                            .price(new BigDecimal("1499.90"))
                            .stock(4)
                            .description("Yüksek ölçekli LLM eğitimi, derin öğrenme ve veri bilimi iş yükleri için 80 GB HBM2e NVIDIA A100 vGPU.")
                            .liveDemoEnabled(false)
                            .build()
            );
            hostingPlanRepository.saveAll(vgpuPlans);
            System.out.println("vGPU sunucu paketleri veritabanına eklendi!");
        }
    }
}