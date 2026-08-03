import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { AuthStackParamList, LanguageCode } from "../types";
import { Screen, PrimaryButton } from "../components/ui";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { theme } from "../theme/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "LanguagePicker">;

const LANGUAGES: { code: LanguageCode; iconName: keyof typeof Ionicons.glyphMap; name: string; region: string }[] = [
  { code: "twi", iconName: "chatbubbles", name: "Twi", region: "Ashanti Region" },
  { code: "ga", iconName: "text", name: "Ga", region: "Greater Accra" },
  { code: "ewe", iconName: "volume-medium", name: "Ewe", region: "Volta Region" },
  { code: "dagbani", iconName: "sparkles", name: "Dagbani", region: "Northern Region" },
  { code: "hausa", iconName: "book", name: "Hausa", region: "Savannah Region" },
];

export default function LanguagePickerScreen({ navigation }: Props) {
  const { updateLanguage } = useAuth();
  const [selected, setSelected] = useState<LanguageCode | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleContinue() {
    if (!selected) return;
    setSaving(true);
    try {
      await updateLanguage(selected);
      navigation.navigate("DailyGoal", { languageCode: selected });
    } catch {
      Alert.alert("Couldn't save your language", "Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Logo size="md" variant="default" />
        <Text style={styles.title}>Which language would you like to learn?</Text>
        <Text style={styles.subtitle}>You can change or add more languages anytime</Text>
      </View>

      <View style={styles.grid}>
        {LANGUAGES.map((lang) => {
          const isSelected = selected === lang.code;
          return (
            <TouchableOpacity
              key={lang.code}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => setSelected(lang.code)}
            >
              <View
                style={[
                  styles.iconBox,
                  isSelected && styles.iconBoxSelected,
                ]}
              >
                <Ionicons
                  name={lang.iconName}
                  size={26}
                  color={isSelected ? "#FFFFFF" : theme.colors.primary}
                />
              </View>
              <Text style={[styles.name, isSelected && styles.nameSelected]}>
                {lang.name}
              </Text>
              <Text style={styles.region}>{lang.region}</Text>
            </TouchableOpacity>
          );
        })}
        <View style={[styles.card, styles.moreCard]}>
          <View style={styles.iconBoxDashed}>
            <Ionicons name="add-circle-outline" size={26} color="#94A3B8" />
          </View>
          <Text style={styles.nameMuted}>Fante & More</Text>
          <Text style={styles.region}>Coming soon</Text>
        </View>
      </View>

      <PrimaryButton
        title={saving ? "Saving language..." : "Continue"}
        onPress={handleContinue}
        disabled={saving || !selected}
        style={{ marginTop: theme.spacing.lg }}
      />
      {saving && <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 10 }} />}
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    alignItems: "center",
    elevation: 1,
  },
  cardSelected: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  moreCard: {
    backgroundColor: "#F8FAFC",
    borderStyle: "dashed",
    borderColor: "#CBD5E1",
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  iconBoxSelected: {
    backgroundColor: theme.colors.primary,
  },
  iconBoxDashed: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  name: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  nameSelected: {
    color: theme.colors.primary,
  },
  nameMuted: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textMuted,
  },
  region: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
});
