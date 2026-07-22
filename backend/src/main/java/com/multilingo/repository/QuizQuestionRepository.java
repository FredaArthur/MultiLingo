package com.multilingo.repository;

import com.multilingo.entity.QuizQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface QuizQuestionRepository extends JpaRepository<QuizQuestion, UUID> {
    List<QuizQuestion> findByQuizIdOrderByOrderIndexAsc(UUID quizId);
    List<QuizQuestion> findByIdIn(List<UUID> ids);
}
