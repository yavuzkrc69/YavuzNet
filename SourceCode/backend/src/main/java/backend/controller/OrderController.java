package backend.controller;

import backend.dto.CreateOrderRequest;
import backend.dto.OrderResponse;
import backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            Authentication authentication,
            @Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.ok(orderService.createOrder(authentication.getName(), request));
    }

    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> getMyOrders(Authentication authentication) {
        return ResponseEntity.ok(orderService.getMyOrders(authentication.getName()));
    }

    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<OrderResponse> cancelService(
            Authentication authentication,
            @PathVariable Long orderId,
            @RequestParam(defaultValue = "0") int instanceIndex) {
        return ResponseEntity.ok(orderService.cancelServiceInstance(authentication.getName(), orderId, instanceIndex));
    }

    @GetMapping("/{orderId}/telemetry")
    public ResponseEntity<String> getServerTelemetry(
            Authentication authentication,
            @PathVariable Long orderId,
            @RequestParam(defaultValue = "0") int instanceIndex) {
        String json = orderService.getServerTelemetryJson(authentication.getName(), orderId, instanceIndex);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(json);
    }

    @GetMapping("/{orderId}/rdp")
    public ResponseEntity<String> downloadRdpFile(
            Authentication authentication,
            @PathVariable Long orderId,
            @RequestParam(defaultValue = "0") int instanceIndex) {
        String rdpContent = orderService.generateRdpFileContent(authentication.getName(), orderId, instanceIndex);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"YavuzNet-VDS-" + orderId + "-" + (instanceIndex + 1) + ".rdp\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(rdpContent);
    }
}