package com.multilingo.repository;

import com.multilingo.entity.UserQuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface UserQuizAttemptRepository extends JpaRepository<UserQuizAttempt, UUID> {
}
