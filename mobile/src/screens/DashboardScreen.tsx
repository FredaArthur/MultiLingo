import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { radius } from "../theme/theme";
import { Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";
import MainLayout from "../components/MainLayout";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";
import { Lesson } from "../types";
import { MultiLingoIcon } from "../components/MultiLingoLogo";

interface ProgressRow {
  lesson_id: string;
  status: "not_started" | "in_progress" | "completed";
  xp_earned: number;
  completed_at: string | null;
}

const LESSON_TYPE_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  Vocabulary: "book-outline",
  Conversation: "chatbubbles-outline",
  Listening: "headset-outline",
  Speaking: "mic-outline",
  Story: "document-text-outline",
};

// Daily goal is stored server-side in minutes (5 / 10 / 20). We don't track actual
// study time yet, so we approximate an XP target from it — ~10 XP per minute,
// which keeps the old default (10 min -> 100 XP) unchanged.
const XP_PER_MINUTE = 10;
const GOAL_OPTIONS: { minutes: 5 | 10 | 20; label: string }[] = [
  { minutes: 5, label: "Casual · 5 min/day" },
  { minutes: 10, label: "Regular · 10 min/day" },
  { minutes: 20, label: "Intense · 20 min/day" },
];

export default function DashboardScreen() {
  const { user, refreshUser } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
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

      // Pull fresh streak_count/xp_total every time the Dashboard is opened,
      // so completing a lesson elsewhere is reflected here without a full logout/login.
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
        <View style={styles.greetingRow}>
          <MultiLingoIcon width={20} />
          <Text style={styles.greeting}>Akwaaba, {user?.display_name?.split(" ")[0] || "friend"}</Text>
        </View>

        <View style={styles.streakBar}>
          <Text style={styles.streakNum}>{user?.streak_count ?? 0}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.streakLabel}>Day streak</Text>
            <Text style={styles.streakSub}>Keep it going!</Text>
          </View>
          <Ionicons name="flame" size={20} color={colors.gold} />
        </View>

        <TouchableOpacity
          style={{ marginBottom: 16 }}
          onPress={handleChangeGoal}
          disabled={changingGoal}
          activeOpacity={0.7}
        >
          <View style={styles.xpLabelRow}>
            <Text style={styles.xpLabel}>
              Daily XP {changingGoal ? "(updating...)" : `· ${dailyGoalMinutes} min goal`}
            </Text>
            <Text style={[styles.xpLabel, { color: colors.gold }]}>
              {dailyXp} / {dailyGoal}
            </Text>
          </View>
          <View style={styles.xpTrack}>
            <View style={[styles.xpFill, { width: `${dailyPct}%` }]} />
          </View>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: 20 }} />
        ) : lessons.length === 0 ? (
          <Text style={styles.empty}>No lessons available yet for this language.</Text>
        ) : (
          <View style={{ gap: 8 }}>
            {lessons.map((lesson, idx) => {
              const progress = progressMap[lesson.id];
              const completed = progress?.status === "completed";
              const prevLesson = idx > 0 ? lessons[idx - 1] : null;
              const prevCompleted = !prevLesson || progressMap[prevLesson.id]?.status === "completed";
              const locked = idx > 0 && !prevCompleted;

              const status = completed ? "Completed" : locked ? "Locked" : idx === 0 ? "In progress" : "Unlocked";

              return (
                <TouchableOpacity
                  key={lesson.id}
                  style={[styles.lessonCard, locked && { opacity: 0.4 }]}
                  disabled={locked}
                  onPress={() => navigation.navigate("LessonPlayer", { lessonId: lesson.id, lessonTitle: lesson.title })}
                >
                  <View style={styles.lessonIcon}>
                    <Ionicons
                      name={locked ? "lock-closed" : completed ? "checkmark-circle" : LESSON_TYPE_ICON[lesson.lesson_type] || "book-outline"}
                      size={16}
                      color={colors.gold}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lessonName}>{lesson.title}</Text>
                    <Text style={styles.lessonStatus}>{status}</Text>
                  </View>
                  {completed && <Text style={styles.lessonXp}>+{progress.xp_earned} XP</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </Screen>
    </MainLayout>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    greeting: { fontSize: 19, fontWeight: "700", color: colors.pearl },
    greetingRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 18 },
    streakBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.overlayGold10,
      borderWidth: 1,
      borderColor: colors.overlayGold15,
      borderRadius: radius.lg,
      padding: 14,
      marginBottom: 16,
    },
    streakNum: { fontSize: 26, fontWeight: "600", color: colors.gold },
    streakLabel: { fontSize: 13, color: colors.pearl, fontWeight: "600" },
    streakSub: { fontSize: 10, color: colors.gold, marginTop: 1, opacity: 0.7 },
    xpLabelRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
    xpLabel: { fontSize: 11, color: colors.slate },
    xpTrack: { height: 6, backgroundColor: colors.overlayWhite08, borderRadius: 3 },
    xpFill: { height: 6, backgroundColor: colors.gold, borderRadius: 3 },
    empty: { color: colors.slate, textAlign: "center", marginTop: 30 },
    lessonCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: 12,
    },
    lessonIcon: {
      width: 34,
      height: 34,
      borderRadius: radius.sm,
      backgroundColor: colors.overlayGold15,
      alignItems: "center",
      justifyContent: "center",
    },
    lessonName: { fontSize: 14, fontWeight: "600", color: colors.pearl },
    lessonStatus: { fontSize: 11, color: colors.slate, marginTop: 1 },
    lessonXp: { fontSize: 12, color: colors.gold, fontWeight: "600" },
  });
}
