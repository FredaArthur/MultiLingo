package com.multilingo.repository;

import com.multilingo.entity.RegistrationVerificationCode;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface RegistrationVerificationCodeRepository extends JpaRepository<RegistrationVerificationCode, UUID> {
    Optional<RegistrationVerificationCode> findFirstByEmailAndCodeAndUsedFalseOrderByCreatedAtDesc(String email, String code);
    Optional<RegistrationVerificationCode> findFirstByEmailIgnoreCaseAndCodeAndUsedFalseOrderByCreatedAtDesc(String email, String code);
}
