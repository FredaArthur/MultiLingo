package com.multilingo.repository;

import com.multilingo.entity.PasswordResetCode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PasswordResetCodeRepository extends JpaRepository<PasswordResetCode, UUID> {
    Optional<PasswordResetCode> findFirstByUserIdAndCodeAndUsedFalseOrderByCreatedAtDesc(UUID userId, String code);
}
