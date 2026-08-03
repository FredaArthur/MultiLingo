import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { AuthStackParamList } from "../types";
import { Screen, PrimaryButton } from "../components/ui";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { theme } from "../theme/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "DailyGoal">;

const GOALS = [
  { key: "casual", iconName: "leaf-outline" as const, label: "Casual · 5 min/day", sub: "Great for beginners" },
  { key: "regular", iconName: "flame-outline" as const, label: "Regular · 10 min/day", sub: "Most popular" },
  { key: "intense", iconName: "flash-outline" as const, label: "Intense · 20 min/day", sub: "For fast learners" },
];

export default function DailyGoalScreen({ route }: Props) {
  const { languageCode } = route.params;
  const { completeOnboarding } = useAuth();
  const [selected, setSelected] = useState("regular");

  async function handleStart() {
    await AsyncStorage.setItem("activeLanguage", languageCode);
    await AsyncStorage.setItem("dailyGoal", selected);
    await completeOnboarding();
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Logo size="md" variant="default" />
        <Text style={styles.title}>Set your daily learning goal</Text>
        <Text style={styles.subtitle}>Consistency beats intensity</Text>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        {GOALS.map((g) => {
          const isSelected = selected === g.key;
          return (
            <TouchableOpacity
              key={g.key}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => setSelected(g.key)}
            >
              <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
                <Ionicons
                  name={g.iconName}
                  size={20}
                  color={isSelected ? "#FFFFFF" : theme.colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, isSelected && styles.labelSelected]}>
                  {g.label}
                </Text>
                <Text style={styles.sub}>{g.sub}</Text>
              </View>
              {isSelected && (
                <Ionicons name="checkmark-circle" size={22} color={theme.colors.primary} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <PrimaryButton
        title="Start learning"
        onPress={handleStart}
        style={{ marginTop: theme.spacing.xl }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.sm,
    textAlign: "center",
  },
  subtitle: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: "center",
  },
  card: {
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
  cardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBoxSelected: {
    backgroundColor: theme.colors.primary,
  },
  label: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  labelSelected: {
    color: theme.colors.primary,
  },
  sub: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
});
