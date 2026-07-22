package com.multilingo.repository;

import com.multilingo.entity.SkillNode;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface SkillNodeRepository extends JpaRepository<SkillNode, UUID> {
    List<SkillNode> findByLanguageIdOrderByOrderIndexAsc(UUID languageId);
}
