package com.multilingo.repository;

import com.multilingo.entity.SavedPhrase;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface SavedPhraseRepository extends JpaRepository<SavedPhrase, UUID> {
    List<SavedPhrase> findByUserIdOrderByCreatedAtDesc(UUID userId);
}
