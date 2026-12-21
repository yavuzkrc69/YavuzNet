package backend.controller;

import backend.dto.CreateQuestionRequest;
import backend.dto.QuestionResponse;
import backend.service.QuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    @GetMapping("/plan/{planId}")
    public ResponseEntity<List<QuestionResponse>> getQuestionsByPlan(@PathVariable Long planId) {
        return ResponseEntity.ok(questionService.getQuestionsByPlan(planId));
    }

    @PostMapping
    public ResponseEntity<QuestionResponse> askQuestion(
            Authentication authentication,
            @Valid @RequestBody CreateQuestionRequest request) {
        return ResponseEntity.ok(questionService.askQuestion(authentication.getName(), request));
    }
}