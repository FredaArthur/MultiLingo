package com.multilingo.controller;

import com.multilingo.dto.ErrorResponse;
import com.multilingo.dto.UpdateDailyGoalRequest;
import com.multilingo.dto.UpdateLanguageRequest;
import com.multilingo.dto.UserWrapperResponse;
import com.multilingo.entity.User;
import com.multilingo.repository.UserRepository;
import com.multilingo.security.CurrentUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UsersController {

    private static final List<String> VALID_LANGUAGES = List.of("twi", "ga", "ewe", "dagbani", "hausa");
    private static final List<Integer> VALID_GOALS = List.of(5, 10, 20);

    private final UserRepository userRepository;

    @Value("${app.upload.avatar-dir}")
    private String avatarDir;

    public UsersController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** Refreshes the logged-in user's data — e.g. after updating settings elsewhere. */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        User user = userRepository.findById(CurrentUser.id()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(new ErrorResponse("User not found"));
        }
        return ResponseEntity.ok(new UserWrapperResponse(user));
    }

    @PatchMapping("/me/language")
    public ResponseEntity<?> updateSelectedLanguage(@RequestBody UpdateLanguageRequest req) {
        if (req.getLanguageCode() == null || !VALID_LANGUAGES.contains(req.getLanguageCode())) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse("languageCode must be one of: " + String.join(", ", VALID_LANGUAGES)));
        }

        User user = userRepository.findById(CurrentUser.id()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(new ErrorResponse("User not found"));
        }

        user.setSelectedLanguage(req.getLanguageCode());
        userRepository.save(user);
        return ResponseEntity.ok(new UserWrapperResponse(user));
    }

    @PatchMapping("/me/daily-goal")
    public ResponseEntity<?> updateDailyGoal(@RequestBody UpdateDailyGoalRequest req) {
        if (req.getMinutes() == null || !VALID_GOALS.contains(req.getMinutes())) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse("minutes must be one of: 5, 10, 20"));
        }

        User user = userRepository.findById(CurrentUser.id()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(new ErrorResponse("User not found"));
        }

        user.setDailyGoalMinutes(req.getMinutes());
        userRepository.save(user);
        return ResponseEntity.ok(new UserWrapperResponse(user));
    }

    /** Accepts a multipart image upload, stores it on local disk, and updates the user's avatar_url. */
    @PostMapping("/me/avatar")
    public ResponseEntity<?> uploadAvatar(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("No file provided"));
        }

        User user = userRepository.findById(CurrentUser.id()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(new ErrorResponse("User not found"));
        }

        try {
            Path dir = Paths.get(avatarDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);

            String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "avatar.jpg";
            String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')) : ".jpg";
            String filename = UUID.randomUUID() + ext;

            Path target = dir.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            user.setAvatarUrl("/avatars/" + filename);
            userRepository.save(user);

            return ResponseEntity.ok(new UserWrapperResponse(user));
        } catch (IOException e) {
            return ResponseEntity.status(500).body(new ErrorResponse("Failed to save avatar"));
        }
    }
}
