package com.multilingo.repository;

import com.multilingo.entity.TranslationHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface TranslationHistoryRepository extends JpaRepository<TranslationHistory, UUID> {
}
