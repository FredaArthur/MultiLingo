package com.multilingo.controller;

import com.multilingo.dto.CompleteLessonRequest;
import com.multilingo.dto.ProgressRow;
import com.multilingo.entity.*;
import com.multilingo.repository.*;
import com.multilingo.security.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final UserProgressRepository userProgressRepository;
    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final SkillNodeRepository skillNodeRepository;
    private final LanguageRepository languageRepository;

    public ProgressController(UserProgressRepository userProgressRepository, UserRepository userRepository,
                               LessonRepository lessonRepository, SkillNodeRepository skillNodeRepository,
                               LanguageRepository languageRepository) {
        this.userProgressRepository = userProgressRepository;
        this.userRepository = userRepository;
        this.lessonRepository = lessonRepository;
        this.skillNodeRepository = skillNodeRepository;
        this.languageRepository = languageRepository;
    }

    @PostMapping("/lessons/{lessonId}/complete")
    @Transactional
    public ResponseEntity<?> markLessonComplete(@PathVariable UUID lessonId, @RequestBody(required = false) CompleteLessonRequest req) {
        UUID userId = CurrentUser.id();
        int xpEarned = (req != null && req.getXpEarned() != null) ? req.getXpEarned() : 0;

        UserProgress progress = userProgressRepository.findByUserIdAndLessonId(userId, lessonId).orElseGet(UserProgress::new);
        progress.setUserId(userId);
        progress.setLessonId(lessonId);
        progress.setStatus("completed");
        progress.setXpEarned(xpEarned);
        progress.setAccuracyScore(req != null ? req.getAccuracyScore() : null);
        progress.setCompletedAt(OffsetDateTime.now());
        userProgressRepository.save(progress);

        User user = userRepository.findById(userId).orElseThrow();
        user.setXpTotal(user.getXpTotal() + xpEarned);

        // Real streak logic: was the last activity yesterday (extend the
        // streak), today already (leave it — already counted), or longer ago
        // / never (streak resets to 1). Nothing was updating streak_count
        // before this — it was always stuck at whatever value registration set.
        LocalDate today = OffsetDateTime.now().toLocalDate();
        LocalDate lastActiveDate = user.getLastActive() != null ? user.getLastActive().toLocalDate() : null;

        if (lastActiveDate == null || lastActiveDate.isBefore(today.minusDays(1))) {
            user.setStreakCount(1);
        } else if (lastActiveDate.equals(today.minusDays(1))) {
            user.setStreakCount(user.getStreakCount() + 1);
        }
        // else: lastActiveDate.equals(today) — already active today, leave streak as-is.

        user.setLastActive(OffsetDateTime.now());
        userRepository.save(user);

        Map<String, Object> body = new HashMap<>();
        body.put("success", true);
        body.put("xp_total", user.getXpTotal());
        return ResponseEntity.ok(body);
    }

    @GetMapping("/me")
    public List<ProgressRow> getUserProgress() {
        UUID userId = CurrentUser.id();
        List<UserProgress> rows = userProgressRepository.findByUserIdOrderByCompletedAtDesc(userId);

        return rows.stream().map(p -> {
            Lesson lesson = lessonRepository.findById(p.getLessonId()).orElse(null);
            SkillNode node = lesson != null ? skillNodeRepository.findById(lesson.getSkillNodeId()).orElse(null) : null;
            Language language = node != null ? languageRepository.findById(node.getLanguageId()).orElse(null) : null;

            return new ProgressRow(
                    p.getLessonId(),
                    p.getStatus(),
                    p.getXpEarned(),
                    p.getAccuracyScore(),
                    p.getCompletedAt(),
                    lesson != null ? lesson.getTitle() : null,
                    node != null ? node.getLanguageId() : null,
                    language != null ? language.getCode() : null
            );
        }).toList();
    }
}
