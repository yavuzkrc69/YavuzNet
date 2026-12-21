package backend.controller;

import backend.dto.*;
import backend.service.HostingPlanService;
import backend.service.QuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final HostingPlanService hostingPlanService;
    private final QuestionService questionService;

    // Sekme 1: Yeni ürün / hosting paketi ekleme
    @PostMapping("/plans")
    public ResponseEntity<HostingPlanResponse> createPlan(@Valid @RequestBody CreatePlanRequest request) {
        return ResponseEntity.ok(hostingPlanService.createPlan(request));
    }

    // Sekme 2: Ürün stok miktarını güncelleme
    @PutMapping("/plans/{id}/stock")
    public ResponseEntity<HostingPlanResponse> updateStock(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStockRequest request) {
        return ResponseEntity.ok(hostingPlanService.updateStock(id, request.getStock()));
    }

    @PutMapping("/plans/reorder")
    public ResponseEntity<List<HostingPlanResponse>> reorderPlans(@RequestBody List<Long> orderedIds) {
        return ResponseEntity.ok(hostingPlanService.reorderPlans(orderedIds));
    }

    @PutMapping("/plans/{id}")
    public ResponseEntity<HostingPlanResponse> updatePlan(
            @PathVariable Long id,
            @Valid @RequestBody CreatePlanRequest request) {
        return ResponseEntity.ok(hostingPlanService.updatePlan(id, request));
    }

    @DeleteMapping("/plans/{id}")
    public ResponseEntity<Void> deletePlan(@PathVariable Long id) {
        hostingPlanService.deletePlan(id);
        return ResponseEntity.noContent().build();
    }

    // Sekme 3: Tüm kullanıcı sorularını görme ve cevaplama
    @GetMapping("/questions")
    public ResponseEntity<List<QuestionResponse>> getAllQuestions() {
        return ResponseEntity.ok(questionService.getAllQuestions());
    }

    @PutMapping("/questions/{id}/answer")
    public ResponseEntity<QuestionResponse> answerQuestion(
            @PathVariable Long id,
            @Valid @RequestBody AnswerQuestionRequest request) {
        return ResponseEntity.ok(questionService.answerQuestion(id, request));
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }
}