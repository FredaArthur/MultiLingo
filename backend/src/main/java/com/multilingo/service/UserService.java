package com.multilingo.service;

import com.multilingo.dto.UpdateDailyGoalRequest;
import com.multilingo.dto.UpdateLanguageRequest;
import com.multilingo.dto.UserWrapperResponse;
import com.multilingo.entity.User;
import com.multilingo.exception.ApiException;
import com.multilingo.repository.UserRepository;
import com.multilingo.security.CurrentUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class UserService {

    private static final List<String> VALID_LANGUAGES = List.of("twi", "ga", "ewe", "dagbani", "hausa");
    private static final List<Integer> VALID_GOALS = List.of(5, 10, 20);
    private static final List<String> ALLOWED_EXTENSIONS = List.of(".jpg", ".jpeg", ".png", ".webp", ".gif");
    private static final long MAX_AVATAR_BYTES = 5 * 1024 * 1024;

    private final UserRepository userRepository;

    @Value("${app.upload.avatar-dir}")
    private String avatarDir;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** Loads the authenticated user or fails with 404. */
    public User requireCurrentUser() {
        User user = userRepository.findById(CurrentUser.id()).orElse(null);
        if (user == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "User not found");
        }
        return user;
    }

    /** Refreshes the logged-in user's data — e.g. after updating settings elsewhere. */
    public UserWrapperResponse getCurrentUser() {
        return new UserWrapperResponse(requireCurrentUser());
    }

    public UserWrapperResponse updateSelectedLanguage(UpdateLanguageRequest req) {
        if (req.getLanguageCode() == null || !VALID_LANGUAGES.contains(req.getLanguageCode())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "languageCode must be one of: " + String.join(", ", VALID_LANGUAGES));
        }

        User user = requireCurrentUser();
        user.setSelectedLanguage(req.getLanguageCode());
        userRepository.save(user);
        return new UserWrapperResponse(user);
    }

    public UserWrapperResponse updateDailyGoal(UpdateDailyGoalRequest req) {
        if (req.getMinutes() == null || !VALID_GOALS.contains(req.getMinutes())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "minutes must be one of: 5, 10, 20");
        }

        User user = requireCurrentUser();
        user.setDailyGoalMinutes(req.getMinutes());
        userRepository.save(user);
        return new UserWrapperResponse(user);
    }

    /**
     * Accepts a multipart image upload, stores it on local disk, and updates the
     * user's avatar_url. Only whitelisted image extensions and the configured
     * multipart size limit are accepted; the stored name is always a random UUID.
     */
    public UserWrapperResponse uploadAvatar(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No file provided");
        }
        if (file.getSize() > MAX_AVATAR_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Avatar image must be 5MB or smaller");
        }

        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "avatar";
        String ext = "";
        int dot = original.lastIndexOf('.');
        if (dot >= 0) {
            ext = original.substring(dot).toLowerCase(Locale.ROOT);
        }
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Only .jpg, .jpeg, .png, .webp, and .gif images are allowed");
        }

        User user = requireCurrentUser();
        try {
            Path dir = Paths.get(avatarDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);

            String filename = UUID.randomUUID() + ext;
            Path target = dir.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            user.setAvatarUrl("/avatars/" + filename);
            userRepository.save(user);

            return new UserWrapperResponse(user);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save avatar");
        }
    }
}
