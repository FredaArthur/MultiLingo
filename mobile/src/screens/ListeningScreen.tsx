import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import { LearningStackParamList } from "../types";
import { Screen } from "../components/ui";
import { theme } from "../theme/theme";

type Props = NativeStackScreenProps<LearningStackParamList, "Listening">;

const OPTIONS = ["Medaase", "Maakye", "Wo ho te sɛn?", "Yɛfrɛ me"];
const CORRECT = "Wo ho te sɛn?";

export default function ListeningScreen({ navigation }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const speak = () => {
    Speech.speak("Wo ho te sɛn?", { language: "en" });
  };

  return (
    <Screen scroll={false} style={styles.container}>
      <Text style={styles.question}>Tap the phrase you hear</Text>

      <TouchableOpacity style={styles.bigAudioBtn} onPress={speak}>
        <Ionicons name="headset" size={32} color={theme.colors.primary} />
      </TouchableOpacity>
      <Text style={styles.caption}>Ghanaian Speaker · Audio Pronunciation</Text>

      <View style={styles.choiceGrid}>
        {OPTIONS.map((opt) => {
          const isCorrectPick = selected === opt && opt === CORRECT;
          const isWrongPick = selected === opt && opt !== CORRECT;
          return (
            <TouchableOpacity
              key={opt}
              style={[
                styles.choice,
                isCorrectPick && styles.choiceCorrect,
                isWrongPick && styles.choiceWrong,
              ]}
              onPress={() => setSelected(opt)}
            >
              <Text
                style={[
                  styles.choiceText,
                  isCorrectPick && styles.textCorrect,
                  isWrongPick && styles.textWrong,
                ]}
              >
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ marginTop: 24, width: "100%" }}>
        <View style={styles.xpLabelRow}>
          <Text style={styles.xpLabel}>Listening Accuracy</Text>
          <Text style={styles.xpValue}>84%</Text>
        </View>
        <View style={styles.xpTrack}>
          <View style={[styles.xpFill, { width: "84%" }]} />
        </View>
      </View>

      {selected && selected !== CORRECT && (
        <View style={styles.wrongFeedbackBox}>
          <Ionicons name="alert-circle" size={20} color="#EF4444" />
          <Text style={styles.wrongFeedbackText}>
            Incorrect answer! The phrase was <Text style={{ fontWeight: "700" }}>"{CORRECT}"</Text>
          </Text>
        </View>
      )}

      {selected === CORRECT && (
        <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  question: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    textAlign: "center",
    marginBottom: theme.spacing.xl,
  },
  bigAudioBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.sm,
    elevation: 3,
  },
  caption: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginBottom: theme.spacing.xl,
    fontWeight: theme.typography.fontWeight.medium,
  },
  choiceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    justifyContent: "space-between",
    width: "100%",
  },
  choice: {
    width: "48%",
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    alignItems: "center",
    elevation: 1,
  },
  choiceCorrect: {
    backgroundColor: "#D1FAE5",
    borderColor: "#10B981",
  },
  choiceWrong: {
    backgroundColor: "#FEE2E2",
    borderColor: "#EF4444",
  },
  choiceText: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
    textAlign: "center",
  },
  textCorrect: {
    color: "#065F46",
  },
  textWrong: {
    color: "#991B1B",
  },
  xpLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  xpLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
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
  continueBtn: {
    width: "100%",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    alignItems: "center",
    marginTop: theme.spacing.xl,
  },
  continueText: {
    color: "#FFFFFF",
    fontWeight: theme.typography.fontWeight.bold,
    fontSize: theme.typography.fontSize.md,
  },
  wrongFeedbackBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#EF4444",
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginTop: theme.spacing.lg,
    width: "100%",
  },
  wrongFeedbackText: {
    fontSize: theme.typography.fontSize.xs,
    color: "#991B1B",
    flex: 1,
  },
});
