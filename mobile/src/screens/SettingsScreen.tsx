import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import {
  scheduleDailyPracticeReminder,
  sendInstantLocalNotification,
  getNotificationSettings,
  updateNotificationSettings,
} from "../utils/notifications";
import { Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { LanguageCode } from "../types";
import { LANGUAGE_META } from "../constants/languages";

const LANGUAGES = Object.values(LANGUAGE_META);

function ToggleRow({
  label,
  on,
  onToggle,
  styles,
}: {
  label: string;
  on: boolean;
  onToggle: () => void;
  styles: ReturnType<typeof makeStyles>;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onToggle}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.togglePill, on && styles.togglePillOn]}>
        <View style={[styles.toggleKnob, on ? { right: 2 } : { left: 2 }]} />
      </View>
    </TouchableOpacity>
  );
}

function NotificationsToggleRow({ styles }: { styles: ReturnType<typeof makeStyles> }) {
  const [dailyReminders, setDailyReminders] = useState(true);
  const [streakAlerts, setStreakAlerts] = useState(true);

  useEffect(() => {
    getNotificationSettings().then((s) => {
      setDailyReminders(s.dailyReminders);
      setStreakAlerts(s.streakAlerts);
    });
  }, []);

  async function handleDailyToggle() {
    const next = !dailyReminders;
    setDailyReminders(next);
    if (next) {
      const ok = await scheduleDailyPracticeReminder(20, 0);
      if (ok) {
        Alert.alert("Daily Reminder Set ⏰", "You will receive a daily reminder at 8:00 PM to keep your streak alive!");
      } else {
        setDailyReminders(false);
        Alert.alert("Permission Required", "Please allow notifications in your device settings.");
      }
    } else {
      await updateNotificationSettings({ dailyReminders: false });
      await Notifications.cancelAllScheduledNotificationsAsync();
    }
  }

  async function handleTestNotification() {
    await sendInstantLocalNotification(
      "Streak Protection Active! 🔥",
      "Great job setting up notifications! Practice 5 minutes today to keep your Ghanaian streak going.",
      "streak"
    );
    Alert.alert("Test Notification Sent 🔔", "A test notification has been sent and added to your Notification Center!");
  }

  return (
    <>
      <ToggleRow label="Daily practice reminders (8 PM)" on={dailyReminders} onToggle={handleDailyToggle} styles={styles} />
      <ToggleRow
        label="Streak protection alerts"
        on={streakAlerts}
        onToggle={() => {
          const next = !streakAlerts;
          setStreakAlerts(next);
          updateNotificationSettings({ streakAlerts: next });
        }}
        styles={styles}
      />
      <TouchableOpacity style={[styles.row, { justifyContent: "center" }]} onPress={handleTestNotification}>
        <Ionicons name="notifications" size={18} color="#D4A843" style={{ marginRight: 8 }} />
        <Text style={[styles.label, { color: "#D4A843", fontWeight: "700" }]}>Send Test Push Notification</Text>
      </TouchableOpacity>
    </>
  );
}

export default function SettingsScreen() {
  const { user, logout, updateLanguage } = useAuth();
  const { colors, mode, toggleTheme } = useTheme();
  const styles = makeStyles(colors);
  const navigation = useNavigation<any>();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const activeLanguage = LANGUAGES.find((l) => l.code === user?.selected_language);

  async function handlePick(code: LanguageCode) {
    if (code === user?.selected_language) {
      setPickerOpen(false);
      return;
    }
    setSaving(true);
    try {
      await updateLanguage(code);
    } catch {
      // Swallow — the row will just show whatever value updateLanguage last
      // successfully set, so the user can see it didn't change and retry.
    } finally {
      setSaving(false);
      setPickerOpen(false);
    }
  }

  return (
    <Screen>
      <TouchableOpacity style={styles.row} onPress={() => setPickerOpen((v) => !v)}>
        <Text style={styles.label}>Active language</Text>
        {saving ? (
          <ActivityIndicator size="small" color={colors.gold} />
        ) : (
          <View style={styles.valueRow}>
            {activeLanguage && <Ionicons name={activeLanguage.icon} size={14} color={colors.gold} />}
            <Text style={[styles.value, { color: colors.gold }]}>
              {activeLanguage ? activeLanguage.name : "Not set"}
            </Text>
            <Ionicons name={pickerOpen ? "chevron-up" : "chevron-down"} size={14} color={colors.slate} />
          </View>
        )}
      </TouchableOpacity>

      {pickerOpen && (
        <View style={styles.picker}>
          {LANGUAGES.map((lang) => (
            <TouchableOpacity key={lang.code} style={styles.pickerRow} onPress={() => handlePick(lang.code)}>
              <View style={styles.valueRow}>
                <Ionicons name={lang.icon} size={16} color={colors.gold} />
                <Text style={styles.pickerText}>{lang.name}</Text>
              </View>
              {lang.code === user?.selected_language && <Ionicons name="checkmark" size={16} color={colors.gold} />}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.row}>
        <Text style={styles.label}>Daily goal</Text>
        <Text style={styles.value}>10 min</Text>
      </View>

      <ToggleRow label="Light mode" on={mode === "light"} onToggle={toggleTheme} styles={styles} />
      <NotificationsToggleRow styles={styles} />

      <TouchableOpacity style={styles.row} onPress={() => navigation.navigate("Account")}>
        <Text style={styles.label}>Account</Text>
        <Text style={styles.value}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.row} onPress={() => navigation.navigate("About")}>
        <Text style={styles.label}>About MultiLingo</Text>
        <Text style={styles.value}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.row} onPress={() => navigation.navigate("AdminPanel")}>
        <Text style={[styles.label, { color: colors.gold }]}>🛠️ Developer & Admin Tools</Text>
        <Text style={[styles.value, { color: colors.gold }]}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={logout} style={{ marginTop: 20 }}>
        <Text style={{ color: colors.danger, textAlign: "center", fontSize: 13 }}>Sign out</Text>
      </TouchableOpacity>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.overlayWhite08,
    },
    label: { fontSize: 13, color: colors.pearl },
    value: { fontSize: 12, color: colors.slate },
    valueRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    picker: {
      backgroundColor: colors.overlayWhite05,
      borderRadius: 10,
      marginBottom: 4,
      overflow: "hidden",
    },
    pickerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.overlayWhite08,
    },
    pickerText: { fontSize: 13, color: colors.pearl },
    togglePill: { width: 36, height: 20, borderRadius: 10, backgroundColor: colors.overlayWhite08, justifyContent: "center" },
    togglePillOn: { backgroundColor: colors.overlayGold15 },
    toggleKnob: { position: "absolute", width: 16, height: 16, borderRadius: 8, backgroundColor: colors.gold },
  });
}
