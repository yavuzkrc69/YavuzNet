package backend.service;

import backend.dto.AnswerQuestionRequest;
import backend.dto.CreateQuestionRequest;
import backend.dto.QuestionResponse;
import backend.entity.HostingPlan;
import backend.entity.ProductQuestion;
import backend.entity.User;
import backend.exception.ResourceNotFoundException;
import backend.repository.HostingPlanRepository;
import backend.repository.ProductQuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final ProductQuestionRepository questionRepository;
    private final HostingPlanRepository hostingPlanRepository;
    private final UserService userService;

    public List<QuestionResponse> getQuestionsByPlan(Long planId) {
        return questionRepository.findByHostingPlanIdOrderByAskedAtDesc(planId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<QuestionResponse> getAllQuestions() {
        return questionRepository.findAllByOrderByAskedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public QuestionResponse askQuestion(String firebaseUid, CreateQuestionRequest request) {
        User user = userService.getCurrentUser(firebaseUid);
        HostingPlan plan = hostingPlanRepository.findById(request.getHostingPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Soru sorulmak istenen paket bulunamadı."));

        ProductQuestion question = ProductQuestion.builder()
                .hostingPlan(plan)
                .user(user)
                .questionText(request.getQuestionText())
                .answered(false)
                .build();

        return toResponse(questionRepository.save(question));
    }

    public QuestionResponse answerQuestion(Long questionId, AnswerQuestionRequest request) {
        ProductQuestion question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Soru bulunamadı: ID " + questionId));

        question.setAnswerText(request.getAnswerText());
        question.setAnswered(true);
        question.setAnsweredAt(LocalDateTime.now());

        return toResponse(questionRepository.save(question));
    }

    public void deleteQuestion(Long questionId) {
        if (!questionRepository.existsById(questionId)) {
            throw new ResourceNotFoundException("Soru bulunamadı: ID " + questionId);
        }
        questionRepository.deleteById(questionId);
    }

    private QuestionResponse toResponse(ProductQuestion q) {
        return QuestionResponse.builder()
                .id(q.getId())
                .hostingPlanId(q.getHostingPlan().getId())
                .planName(q.getHostingPlan().getName())
                .userName(q.getUser().getFullName())
                .userEmail(q.getUser().getEmail())
                .questionText(q.getQuestionText())
                .answerText(q.getAnswerText())
                .askedAt(q.getAskedAt())
                .answeredAt(q.getAnsweredAt())
                .answered(q.isAnswered())
                .build();
    }
}