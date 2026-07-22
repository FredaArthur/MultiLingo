package com.multilingo.controller;

import com.multilingo.dto.LeaderboardResponse;
import com.multilingo.dto.LeaderboardRow;
import com.multilingo.entity.User;
import com.multilingo.repository.UserRepository;
import com.multilingo.security.CurrentUser;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class LeaderboardController {

    private final UserRepository userRepository;

    public LeaderboardController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/leaderboard")
    public LeaderboardResponse getLeaderboard() {
        List<User> all = userRepository.findAll(Sort.by(Sort.Direction.DESC, "xpTotal"));

        List<LeaderboardRow> ranked = new java.util.ArrayList<>();
        long rank = 1;
        for (User u : all) {
            ranked.add(new LeaderboardRow(u.getId(), u.getDisplayName(), u.getXpTotal(), u.getStreakCount(), rank));
            rank++;
        }

        List<LeaderboardRow> top20 = ranked.stream().limit(20).toList();

        UUID currentUserId = CurrentUser.id();
        LeaderboardRow me = ranked.stream().filter(r -> r.getId().equals(currentUserId)).findFirst().orElse(null);

        return new LeaderboardResponse(top20, me);
    }
}
