import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "../components/ui";
import MainLayout from "../components/MainLayout";
import { Avatar } from "../components/Avatar";
import { useAuth } from "../context/AuthContext";
import { apiClient, AUDIO_BASE_URL } from "../api/client";
import { theme } from "../theme/theme";

interface ProgressRow {
  lesson_id: string;
  status: "not_started" | "in_progress" | "completed";
}

interface Badge {
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  earned: boolean;
}

export default function ProfileScreen() {
  const { user, refreshUser } = useAuth();
  const navigation = useNavigation<any>();
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    apiClient
      .get<ProgressRow[]>("/progress/me")
      .then((res) => setProgress(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const completedCount = progress.filter((p) => p.status === "completed").length;
  const xp = user?.xp_total ?? 0;
  const streak = user?.streak_count ?? 0;

  const badges: Badge[] = [
    { iconName: "flame", label: "3-day streak", earned: streak >= 3 },
    { iconName: "checkmark-circle", label: "First lesson", earned: completedCount >= 1 },
    { iconName: "earth", label: "5 lessons done", earned: completedCount >= 5 },
    { iconName: "trophy", label: "500 XP", earned: xp >= 500 },
    { iconName: "star", label: "10-day streak", earned: streak >= 10 },
  ];

  const handleImageSelected = async (imageUri: string) => {
    const filename = imageUri.split("/").pop() || "avatar.jpg";
    const match = /\.(\w+)$/.exec(filename);
    const ext = match ? match[1].toLowerCase() : "jpg";
    const mimeType = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

    const formData = new FormData();
    formData.append("file", { uri: imageUri, name: filename, type: mimeType } as any);

    setUploading(true);
    try {
      await apiClient.post("/users/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshUser();
      Alert.alert("Success", "Profile picture updated successfully!");
    } catch (err: any) {
      Alert.alert("Upload failed", err?.response?.data?.error || "Could not update profile picture.");
    } finally {
      setUploading(false);
    }
  };

  const avatarUri = user?.avatar_url
    ? user.avatar_url.startsWith("http")
      ? user.avatar_url
      : `${AUDIO_BASE_URL}${user.avatar_url}`
    : null;

  return (
    <MainLayout active="Profile">
      <Screen>
        <View style={styles.profileHeader}>
          <Avatar
            uri={avatarUri}
            size={90}
            editable={true}
            isLoading={uploading}
            onImageSelected={handleImageSelected}
          />
          <Text style={styles.name}>{user?.display_name || "Ghanaian Learner"}</Text>
          <Text style={styles.handle}>
            @{user?.email?.split("@")[0] || "learner"} · {user?.selected_language ? user.selected_language.toUpperCase() : "TWI"} learner
          </Text>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statBox}>
            <Ionicons name="flame" size={20} color="#F59E0B" />
            <Text style={styles.statVal}>{streak}</Text>
            <Text style={styles.statKey}>Day streak</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="star" size={20} color={theme.colors.primary} />
            <Text style={styles.statVal}>{xp}</Text>
            <Text style={styles.statKey}>Total XP</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="school" size={20} color="#10B981" />
            <Text style={styles.statVal}>{loading ? "–" : completedCount}</Text>
            <Text style={styles.statKey}>Lessons done</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Earned Badges</Text>
        <View style={styles.badgeRow}>
          {badges.map((b) => (
            <View key={b.label} style={[styles.badgeCard, !b.earned && styles.badgeLocked]}>
              <Ionicons
                name={b.earned ? b.iconName : "lock-closed"}
                size={22}
                color={b.earned ? theme.colors.primary : "#94A3B8"}
              />
              <Text style={[styles.badgeText, !b.earned && styles.badgeTextLocked]}>
                {b.label}
              </Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate("Settings")}
          style={styles.settingsButton}
        >
          <Ionicons name="settings-outline" size={18} color={theme.colors.primary} />
          <Text style={styles.settingsText}>Settings & Preferences</Text>
        </TouchableOpacity>
      </Screen>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    alignItems: "center",
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  name: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.md,
  },
  handle: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  statRow: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  statBox: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    alignItems: "center",
    elevation: 1,
  },
  statVal: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginTop: 4,
  },
  statKey: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  badgeCard: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
  },
  badgeLocked: {
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
    opacity: 0.7,
  },
  badgeText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
    flex: 1,
  },
  badgeTextLocked: {
    color: theme.colors.textMuted,
  },
  settingsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  settingsText: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.semibold,
    fontSize: theme.typography.fontSize.sm,
  },
});
