import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { AuthStackParamList } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, PrimaryButton } from "../components/ui";
import { useAuth } from "../context/AuthContext";

type Props = NativeStackScreenProps<AuthStackParamList, "DailyGoal">;

const GOALS = [
  { key: "casual", icon: "leaf-outline" as const, label: "Casual · 5 min/day", sub: "Great for beginners" },
  { key: "regular", icon: "flame-outline" as const, label: "Regular · 10 min/day", sub: "Most popular" },
  { key: "intense", icon: "flash-outline" as const, label: "Intense · 20 min/day", sub: "For fast learners" },
];

export default function DailyGoalScreen({ route }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { languageCode } = route.params;
  const { completeOnboarding } = useAuth();
  const [selected, setSelected] = useState("regular");

  async function handleStart() {
    await AsyncStorage.setItem("activeLanguage", languageCode);
    await AsyncStorage.setItem("dailyGoal", selected);
    // Flips `onboarded` to true, which switches AppNavigator into the main app.
    await completeOnboarding();
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Set your goal</Text>
        <Text style={styles.subtitle}>Consistency beats intensity</Text>
      </View>

      <View style={{ gap: 8 }}>
        {GOALS.map((g) => {
          const isSelected = selected === g.key;
          return (
            <TouchableOpacity
              key={g.key}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => setSelected(g.key)}
            >
              <View style={styles.iconBox}>
                <Ionicons name={g.icon} size={16} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{g.label}</Text>
                <Text style={styles.sub}>{g.sub}</Text>
              </View>
              {isSelected && <Ionicons name="checkmark" size={18} color={colors.gold} />}
            </TouchableOpacity>
          );
        })}
      </View>

      <PrimaryButton title="Start learning" onPress={handleStart} style={{ marginTop: 32 }} />
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  header: { alignItems: "center", marginBottom: 24, marginTop: 24 },
  title: { fontSize: 22, fontWeight: "600", color: colors.pearl },
  subtitle: { fontSize: 13, color: colors.slate, marginTop: 4 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(26,58,143,0.4)",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.12)",
    borderRadius: radius.lg,
    padding: 12,
  },
  cardSelected: { borderColor: colors.gold, backgroundColor: "rgba(212,168,67,0.08)" },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: "rgba(212,168,67,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontSize: 13, fontWeight: "600", color: colors.pearl },
  sub: { fontSize: 11, color: colors.slate, marginTop: 1 },
});
}
