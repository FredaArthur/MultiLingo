package com.multilingo.repository;

import com.multilingo.entity.QuizOption;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface QuizOptionRepository extends JpaRepository<QuizOption, UUID> {
    List<QuizOption> findByQuestionId(UUID questionId);
}
