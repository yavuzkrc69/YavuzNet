package backend.controller;

import backend.dto.HostingPlanResponse;
import backend.service.HostingPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/plans")
@RequiredArgsConstructor
public class HostingPlanController {

    private final HostingPlanService hostingPlanService;

    @GetMapping
    public ResponseEntity<List<HostingPlanResponse>> getAllPlans(
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(hostingPlanService.getAllPlans(category));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HostingPlanResponse> getPlanById(@PathVariable Long id) {
        return ResponseEntity.ok(hostingPlanService.getPlanById(id));
    }
}