package com.multilingo.controller;

import com.multilingo.dto.*;
import com.multilingo.entity.Quiz;
import com.multilingo.entity.QuizOption;
import com.multilingo.entity.QuizQuestion;
import com.multilingo.entity.UserQuizAttempt;
import com.multilingo.repository.QuizOptionRepository;
import com.multilingo.repository.QuizQuestionRepository;
import com.multilingo.repository.QuizRepository;
import com.multilingo.repository.UserQuizAttemptRepository;
import com.multilingo.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class QuizzesController {

    private final QuizRepository quizRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final QuizOptionRepository quizOptionRepository;
    private final UserQuizAttemptRepository userQuizAttemptRepository;

    public QuizzesController(QuizRepository quizRepository, QuizQuestionRepository quizQuestionRepository,
                              QuizOptionRepository quizOptionRepository,
                              UserQuizAttemptRepository userQuizAttemptRepository) {
        this.quizRepository = quizRepository;
        this.quizQuestionRepository = quizQuestionRepository;
        this.quizOptionRepository = quizOptionRepository;
        this.userQuizAttemptRepository = userQuizAttemptRepository;
    }

    @GetMapping("/lessons/{lessonId}/quiz")
    public ResponseEntity<?> getQuizForLesson(@PathVariable UUID lessonId) {
        Quiz quiz = quizRepository.findFirstByLessonId(lessonId).orElse(null);
        if (quiz == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse("No quiz found for this lesson"));
        }

        List<QuizQuestion> questions = quizQuestionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId());
        List<QuizQuestionResponse> response = questions.stream()
                .map(q -> new QuizQuestionResponse(
                        q.getId(),
                        q.getQuestionText(),
                        q.getOrderIndex(),
                        q.getCorrectOption(),
                        quizOptionRepository.findByQuestionId(q.getId()).stream().map(QuizOption::getOptionText).toList()
                ))
                .toList();

        return ResponseEntity.ok(new QuizDetailResponse(quiz, response));
    }

    @PostMapping("/quizzes/{quizId}/submit")
    public ResponseEntity<?> submitQuiz(@PathVariable UUID quizId, @RequestBody SubmitQuizRequest req) {
        if (req.getAnswers() == null || req.getAnswers().isEmpty()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("answers array is required"));
        }

        List<UUID> questionIds = req.getAnswers().stream().map(a -> UUID.fromString(a.getQuestionId())).toList();
        List<QuizQuestion> questions = quizQuestionRepository.findByIdIn(questionIds);

        Map<UUID, String> correctMap = new HashMap<>();
        for (QuizQuestion q : questions) correctMap.put(q.getId(), q.getCorrectOption());

        int score = 0;
        for (var answer : req.getAnswers()) {
            UUID qid = UUID.fromString(answer.getQuestionId());
            if (correctMap.get(qid) != null && correctMap.get(qid).equals(answer.getSelectedOption())) {
                score++;
            }
        }

        UserQuizAttempt attempt = new UserQuizAttempt();
        attempt.setUserId(CurrentUser.id());
        attempt.setQuizId(quizId);
        attempt.setScore(score);
        attempt.setTotalQuestions(req.getAnswers().size());
        userQuizAttemptRepository.save(attempt);

        return ResponseEntity.ok(new SubmitQuizResponse(score, req.getAnswers().size()));
    }
}
