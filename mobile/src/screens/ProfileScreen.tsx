import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Image, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";
import MainLayout from "../components/MainLayout";
import { useAuth } from "../context/AuthContext";
import { apiClient, AUDIO_BASE_URL } from "../api/client";
import { MultiLingoIcon } from "../components/MultiLingoLogo";

interface ProgressRow {
  lesson_id: string;
  status: "not_started" | "in_progress" | "completed";
}

interface Badge {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  earned: boolean;
}

export default function ProfileScreen() {
  const { user, refreshUser } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const navigation = useNavigation<any>();
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    apiClient
      .get<ProgressRow[]>("/progress/me")
      .then((res) => setProgress(res.data))
      .finally(() => setLoading(false));
  }, []);

  const completedCount = progress.filter((p) => p.status === "completed").length;
  const xp = user?.xp_total ?? 0;
  const streak = user?.streak_count ?? 0;

  const badges: Badge[] = [
    { icon: "flame", label: "3-day streak", earned: streak >= 3 },
    { icon: "locate", label: "First lesson", earned: completedCount >= 1 },
    { icon: "globe", label: "5 lessons done", earned: completedCount >= 5 },
    { icon: "trophy", label: "500 XP", earned: xp >= 500 },
    { icon: "star", label: "10-day streak", earned: streak >= 10 },
  ];

  async function pickAndUpload(useCamera: boolean) {
    // Calling the picker/camera launcher directly (rather than pre-checking
    // permissions with a separate call) is the more reliable pattern —
    // requestMediaLibraryPermissionsAsync() can falsely report "not granted"
    // on some Android versions even right after the user allows it. The
    // launch functions below prompt for permission internally when needed.
    let result;
    try {
      result = useCamera
        ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 })
        : await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    } catch {
      Alert.alert(
        "Permission needed",
        useCamera
          ? "Camera access is required. Check your phone's Settings app > MultiLingo > Permissions."
          : "Photo access is required. Check your phone's Settings app > MultiLingo > Permissions."
      );
      return;
    }

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    const filename = asset.uri.split("/").pop() || "avatar.jpg";
    const match = /\.(\w+)$/.exec(filename);
    const ext = match ? match[1].toLowerCase() : "jpg";
    const mimeType = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

    const formData = new FormData();
    // React Native's fetch/FormData expects this specific shape for file uploads.
    formData.append("file", { uri: asset.uri, name: filename, type: mimeType } as any);

    setUploading(true);
    try {
      await apiClient.post("/users/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshUser();
    } catch (err: any) {
      Alert.alert("Upload failed", err?.response?.data?.error || "Please try a different photo.");
    } finally {
      setUploading(false);
    }
  }

  function showPickerOptions() {
    Alert.alert("Update profile photo", undefined, [
      { text: "Take photo", onPress: () => pickAndUpload(true) },
      { text: "Choose from library", onPress: () => pickAndUpload(false) },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  return (
    <MainLayout active="Profile">
      <Screen>
        <TouchableOpacity style={styles.avatarWrap} onPress={showPickerOptions} disabled={uploading}>
          <View style={styles.avatar}>
            {uploading ? (
              <ActivityIndicator color={colors.gold} />
            ) : user?.avatar_url ? (
              <Image source={{ uri: `${AUDIO_BASE_URL}${user.avatar_url}` }} style={styles.avatarImage} />
            ) : (
              <Ionicons name="person" size={26} color={colors.pearl} />
            )}
          </View>
          <View style={styles.avatarBadge}>
            <Ionicons name="camera" size={11} color={colors.navy} />
          </View>
        </TouchableOpacity>
        <View style={styles.nameRow}>
          <MultiLingoIcon width={18} />
          <Text style={styles.name}>{user?.display_name}</Text>
        </View>
        <Text style={styles.handle}>@{user?.email?.split("@")[0]} · {user?.selected_language || "Twi"} learner</Text>

        <View style={styles.statRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{streak}</Text>
            <Text style={styles.statKey}>Day streak</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{xp}</Text>
            <Text style={styles.statKey}>Total XP</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{loading ? "–" : completedCount}</Text>
            <Text style={styles.statKey}>Lessons done</Text>
          </View>
        </View>

        <Text style={styles.badgesLabel}>Earned badges</Text>
        <View style={styles.badgeRow}>
          {badges.map((b) => (
            <View key={b.label} style={[styles.badge, !b.earned && { opacity: 0.3 }]}>
              <Ionicons
                name={b.earned ? b.icon : "lock-closed"}
                size={15}
                color={b.earned ? colors.gold : colors.slate}
              />
            </View>
          ))}
        </View>

        <TouchableOpacity onPress={() => navigation.navigate("Settings")} style={{ marginTop: 24 }}>
          <Text style={{ color: colors.gold, textAlign: "center", fontSize: 13 }}>Settings</Text>
        </TouchableOpacity>
      </Screen>
    </MainLayout>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    avatarWrap: { alignSelf: "center", marginBottom: 8 },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.royal,
      borderWidth: 2,
      borderColor: colors.gold,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    avatarImage: { width: "100%", height: "100%" },
    avatarBadge: {
      position: "absolute",
      bottom: -2,
      right: -2,
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: colors.gold,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.navy,
    },
    name: { fontSize: 16, fontWeight: "600", color: colors.pearl },
    nameRow: { flexDirection: "row", alignItems: "center", gap: 8, justifyContent: "center", marginTop: 8 },
    handle: { fontSize: 11, color: colors.slate, textAlign: "center", marginBottom: 16 },
    statRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
    statBox: {
      flex: 1,
      backgroundColor: colors.overlayWhite05,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingVertical: 10,
      alignItems: "center",
    },
    statVal: { fontSize: 17, fontWeight: "600", color: colors.gold },
    statKey: { fontSize: 10, color: colors.slate, marginTop: 2 },
    badgesLabel: { fontSize: 11, color: colors.slate, marginBottom: 8 },
    badgeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
    badge: {
      width: 34,
      height: 34,
      borderRadius: radius.sm,
      backgroundColor: colors.overlayGold12,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
  });
}
