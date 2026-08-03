import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "../components/ui";
import MainLayout from "../components/MainLayout";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";
import { Lesson } from "../types";
import { theme } from "../theme/theme";

interface ProgressRow {
  lesson_id: string;
  status: "not_started" | "in_progress" | "completed";
  xp_earned: number;
  completed_at: string | null;
}

const LESSON_TYPE_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  Vocabulary: "book",
  Conversation: "chatbubbles",
  Listening: "headset",
  Speaking: "mic",
  Story: "document-text",
};

const XP_PER_MINUTE = 10;
const GOAL_OPTIONS: { minutes: 5 | 10 | 20; label: string }[] = [
  { minutes: 5, label: "Casual · 5 min/day" },
  { minutes: 10, label: "Regular · 10 min/day" },
  { minutes: 20, label: "Intense · 20 min/day" },
];

export default function DashboardScreen() {
  const { user, refreshUser } = useAuth();
  const navigation = useNavigation<any>();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, ProgressRow>>({});
  const [dailyXp, setDailyXp] = useState(0);
  const [loading, setLoading] = useState(true);
  const [changingGoal, setChangingGoal] = useState(false);

  const load = useCallback(async () => {
    try {
      const languageCode = user?.selected_language || "twi";

      const [lessonsRes, progressRes] = await Promise.all([
        apiClient.get<Lesson[]>(`/languages/${languageCode}/lessons`),
        apiClient.get<ProgressRow[]>("/progress/me"),
      ]);

      const pMap: Record<string, ProgressRow> = {};
      let todayXp = 0;
      const today = new Date().toDateString();
      progressRes.data.forEach((p) => {
        pMap[p.lesson_id] = p;
        if (p.completed_at && new Date(p.completed_at).toDateString() === today) {
          todayXp += p.xp_earned;
        }
      });

      setProgressMap(pMap);
      setDailyXp(todayXp);
      setLessons(lessonsRes.data);

      await refreshUser();
    } catch (err) {
      console.log("Dashboard load failed", err);
    } finally {
      setLoading(false);
    }
  }, [user?.selected_language]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleChangeGoal() {
    Alert.alert(
      "Set your daily goal",
      undefined,
      [
        ...GOAL_OPTIONS.map((g) => ({
          text: g.label,
          onPress: () => saveGoal(g.minutes),
        })),
        { text: "Cancel", style: "cancel" as const },
      ]
    );
  }

  async function saveGoal(minutes: number) {
    setChangingGoal(true);
    try {
      await apiClient.patch("/users/me/daily-goal", { minutes });
      await refreshUser();
    } catch (err) {
      Alert.alert("Couldn't update goal", "Please try again.");
    } finally {
      setChangingGoal(false);
    }
  }

  const dailyGoalMinutes = user?.daily_goal_minutes ?? 10;
  const dailyGoal = dailyGoalMinutes * XP_PER_MINUTE;
  const dailyPct = Math.min(100, Math.round((dailyXp / dailyGoal) * 100));

  return (
    <MainLayout active="Dashboard">
      <Screen>
        {/* Header Branding */}
        <View style={styles.topHeader}>
          <Logo size="sm" variant="default" />
        </View>

        <Text style={styles.greeting}>
          Akwaaba, {user?.display_name?.split(" ")[0] || "friend"}
        </Text>

        {/* Streak Card */}
        <View style={styles.streakBar}>
          <Ionicons name="flame" size={32} color="#F59E0B" />
          <View style={{ flex: 1 }}>
            <Text style={styles.streakLabel}>Day streak</Text>
            <Text style={styles.streakSub}>Keep your Ghanaian learning streak alive!</Text>
          </View>
          <Text style={styles.streakNum}>{user?.streak_count ?? 0}</Text>
        </View>

        {/* XP Daily Progress */}
        <TouchableOpacity
          style={styles.xpCard}
          onPress={handleChangeGoal}
          disabled={changingGoal}
          activeOpacity={0.8}
        >
          <View style={styles.xpLabelRow}>
            <Text style={styles.xpLabel}>
              Daily Goal {changingGoal ? "(updating...)" : `· ${dailyGoalMinutes} min/day`}
            </Text>
            <Text style={styles.xpValue}>
              {dailyXp} / {dailyGoal} XP
            </Text>
          </View>
          <View style={styles.xpTrack}>
            <View style={[styles.xpFill, { width: `${dailyPct}%` }]} />
          </View>
        </TouchableOpacity>

        {/* Lessons List */}
        <Text style={styles.sectionHeader}>Lessons & Modules</Text>

        {loading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} />
        ) : lessons.length === 0 ? (
          <Text style={styles.empty}>No lessons available yet for this language.</Text>
        ) : (
          <View style={{ gap: 10, marginBottom: theme.spacing.lg }}>
            {lessons.map((lesson, idx) => {
              const progress = progressMap[lesson.id];
              const completed = progress?.status === "completed";
              const prevLesson = idx > 0 ? lessons[idx - 1] : null;
              const prevCompleted = !prevLesson || progressMap[prevLesson.id]?.status === "completed";
              const locked = idx > 0 && !prevCompleted;

              const status = completed ? "Completed" : locked ? "Locked" : idx === 0 ? "In progress" : "Unlocked";
              const iconName = locked
                ? "lock-closed"
                : completed
                ? "checkmark-circle"
                : LESSON_TYPE_ICON[lesson.lesson_type] || "book";

              return (
                <TouchableOpacity
                  key={lesson.id}
                  style={[styles.lessonCard, locked && styles.lockedCard]}
                  disabled={locked}
                  onPress={() =>
                    navigation.navigate("LessonPlayer", {
                      lessonId: lesson.id,
                      lessonTitle: lesson.title,
                    })
                  }
                >
                  <View
                    style={[
                      styles.lessonIconContainer,
                      completed && styles.completedIconBg,
                      locked && styles.lockedIconBg,
                    ]}
                  >
                    <Ionicons
                      name={iconName}
                      size={20}
                      color={
                        completed
                          ? "#10B981"
                          : locked
                          ? "#94A3B8"
                          : theme.colors.primary
                      }
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.lessonName, locked && styles.lockedText]}>
                      {lesson.title}
                    </Text>
                    <Text style={styles.lessonStatus}>{status}</Text>
                  </View>
                  {completed ? (
                    <Text style={styles.lessonXp}>+{progress.xp_earned} XP</Text>
                  ) : (
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </Screen>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  greeting: {
    fontSize: theme.typography.fontSize.heading,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  streakBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    elevation: 2,
  },
  streakNum: {
    fontSize: 24,
    fontWeight: theme.typography.fontWeight.bold,
    color: "#F59E0B",
  },
  streakLabel: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  streakSub: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  xpCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  xpLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  xpLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  xpValue: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.bold,
  },
  xpTrack: {
    height: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    overflow: "hidden",
  },
  xpFill: {
    height: 8,
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
  },
  sectionHeader: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  empty: {
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginTop: 30,
  },
  lessonCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    elevation: 1,
  },
  lockedCard: {
    backgroundColor: "#F8FAFC",
    opacity: 0.7,
  },
  lessonIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  completedIconBg: {
    backgroundColor: "#D1FAE5",
  },
  lockedIconBg: {
    backgroundColor: "#E2E8F0",
  },
  lessonName: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  lockedText: {
    color: theme.colors.textMuted,
  },
  lessonStatus: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  lessonXp: {
    fontSize: theme.typography.fontSize.sm,
    color: "#10B981",
    fontWeight: theme.typography.fontWeight.bold,
  },
});
