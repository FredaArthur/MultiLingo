package com.multilingo.dto;

import java.util.List;

public class LeaderboardResponse {
    private final List<LeaderboardRow> leaderboard;
    private final LeaderboardRow me;

    public LeaderboardResponse(List<LeaderboardRow> leaderboard, LeaderboardRow me) {
        this.leaderboard = leaderboard;
        this.me = me;
    }

    public List<LeaderboardRow> getLeaderboard() { return leaderboard; }
    public LeaderboardRow getMe() { return me; }
}
