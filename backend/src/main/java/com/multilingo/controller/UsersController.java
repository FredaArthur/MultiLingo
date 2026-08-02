package com.multilingo.controller;

import com.multilingo.dto.UpdateDailyGoalRequest;
import com.multilingo.dto.UpdateLanguageRequest;
import com.multilingo.dto.UserWrapperResponse;
import com.multilingo.service.UserService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users")
public class UsersController {

    private final UserService userService;

    public UsersController(UserService userService) {
        this.userService = userService;
    }

    /** Refreshes the logged-in user's data — e.g. after updating settings elsewhere. */
    @GetMapping("/me")
    public UserWrapperResponse getCurrentUser() {
        return userService.getCurrentUser();
    }

    @PatchMapping("/me/language")
    public UserWrapperResponse updateSelectedLanguage(@RequestBody UpdateLanguageRequest req) {
        return userService.updateSelectedLanguage(req);
    }

    @PatchMapping("/me/daily-goal")
    public UserWrapperResponse updateDailyGoal(@RequestBody UpdateDailyGoalRequest req) {
        return userService.updateDailyGoal(req);
    }

    /** Accepts a multipart image upload, stores it on local disk, and updates the user's avatar_url. */
    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public UserWrapperResponse uploadAvatar(@RequestParam("file") MultipartFile file) {
        return userService.uploadAvatar(file);
    }
}
