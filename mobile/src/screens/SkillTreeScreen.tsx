import React, { useCallback, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, SectionLabel } from "../components/ui";
import MainLayout from "../components/MainLayout";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";
import { SkillNode, Lesson } from "../types";

type NodeState = "done" | "active" | "locked";

interface ProgressRow {
  lesson_id: string;
  status: "not_started" | "in_progress" | "completed";
}

export default function SkillTreeScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { user } = useAuth();
  const navigation = useNavigation<any>();
  const [nodes, setNodes] = useState<SkillNode[]>([]);
  const [lessonsByNode, setLessonsByNode] = useState<Record<string, Lesson[]>>({});
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user?.selected_language) {
      setLoading(false);
      return;
    }
    try {
      const [skillsRes, lessonsRes, progressRes] = await Promise.all([
        apiClient.get(`/languages/${user.selected_language}/skills`),
        apiClient.get(`/languages/${user.selected_language}/lessons`),
        apiClient.get(`/progress/me`),
      ]);

      const grouped: Record<string, Lesson[]> = {};
      for (const lesson of lessonsRes.data as Lesson[]) {
        (grouped[lesson.skill_node_id] ||= []).push(lesson);
      }

      const completed = new Set<string>(
        (progressRes.data as ProgressRow[]).filter((p) => p.status === "completed").map((p) => p.lesson_id)
      );

      setNodes(skillsRes.data);
      setLessonsByNode(grouped);
      setCompletedLessonIds(completed);
    } catch {
      // Leave arrays empty — the empty-state message below covers this.
    } finally {
      setLoading(false);
    }
  }, [user?.selected_language]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function stateFor(node: SkillNode): NodeState {
    if ((user?.xp_total ?? 0) < node.unlock_threshold_xp) return "locked";
    const lessons = lessonsByNode[node.id] || [];
    if (lessons.length > 0 && lessons.every((l) => completedLessonIds.has(l.id))) return "done";
    return "active";
  }

  function handlePress(node: SkillNode) {
    const lessons = lessonsByNode[node.id] || [];
    const next = lessons.find((l) => !completedLessonIds.has(l.id)) || lessons[0];
    if (next) {
      navigation.navigate("LessonPlayer", { lessonId: next.id, lessonTitle: next.title });
    }
  }

  return (
    <MainLayout active="SkillTree">
      <Screen>
        <SectionLabel>Skill Tree</SectionLabel>

        <TouchableOpacity style={styles.gameCard} onPress={() => navigation.navigate("WordGame")}>
          <View style={styles.gameIcon}>
            <Ionicons name="text-outline" size={20} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.gameTitle}>Word Builder</Text>
            <Text style={styles.gameSubtitle}>Tap letters to spell the word</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.gold} />
        </TouchableOpacity>

        {loading && <ActivityIndicator color={colors.gold} style={{ marginTop: 20 }} />}

        {!loading && !user?.selected_language && (
          <Text style={styles.emptyText}>Pick a language in Settings to see your skill tree.</Text>
        )}

        {!loading && user?.selected_language && nodes.length === 0 && (
          <Text style={styles.emptyText}>No skills published for this language yet.</Text>
        )}

        <View style={{ alignItems: "center", gap: 0 }}>
          {nodes.map((node, idx) => {
            const state = stateFor(node);
            const icon =
              state === "done" ? "checkmark" : state === "locked" ? "lock-closed" : "book-outline";
            return (
              <React.Fragment key={node.id}>
                <TouchableOpacity
                  style={styles.row}
                  disabled={state === "locked"}
                  onPress={() => handlePress(node)}
                >
                  <View
                    style={[
                      styles.node,
                      state === "done" && styles.nodeDone,
                      state === "active" && styles.nodeActive,
                      state === "locked" && styles.nodeLocked,
                    ]}
                  >
                    <Ionicons
                      name={icon as keyof typeof Ionicons.glyphMap}
                      size={state === "active" ? 18 : 16}
                      color={state === "locked" ? "rgba(255,255,255,0.2)" : colors.gold}
                    />
                  </View>
                  <Text style={[styles.label, state === "locked" && { opacity: 0.4 }]}>{node.title}</Text>
                </TouchableOpacity>
                {idx < nodes.length - 1 && (
                  <View style={[styles.connector, state === "locked" && { opacity: 0.3 }]} />
                )}
              </React.Fragment>
            );
          })}
        </View>
      </Screen>
    </MainLayout>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  emptyText: { fontSize: 12, color: colors.slate, marginBottom: 12 },
  gameCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.overlayGold10,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  gameTitle: { fontSize: 14, fontWeight: "700", color: colors.pearl },
  gameSubtitle: { fontSize: 11, color: colors.slate, marginTop: 1 },
  gameIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.overlayGold15,
    alignItems: "center",
    justifyContent: "center",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12, width: "100%", maxWidth: 260 },
  node: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.03)",
    alignItems: "center",
    justifyContent: "center",
  },
  nodeDone: { backgroundColor: "rgba(212,168,67,0.2)", borderColor: colors.gold },
  nodeActive: {
    backgroundColor: "rgba(26,58,143,0.6)",
    borderColor: colors.royal,
    shadowColor: colors.royal,
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  nodeLocked: { backgroundColor: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.1)" },
  connector: { width: 2, height: 20, backgroundColor: "rgba(212,168,67,0.2)", marginLeft: 26 },
  label: { fontSize: 13, color: colors.slate, fontWeight: "500" },
});
}
