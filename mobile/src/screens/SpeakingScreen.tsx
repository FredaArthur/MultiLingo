import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { LearningStackParamList } from "../types";
import { Screen, ThemedModal } from "../components/ui";
import { theme } from "../theme/theme";
import { speakText } from "../utils/audio";

type Props = NativeStackScreenProps<LearningStackParamList, "Speaking">;

const TARGET_PHRASE = "Wo ho te sɛn?";
const PHONEMES = [
  { text: "Wo", ok: true },
  { text: "ho", ok: true },
  { text: "te", ok: false },
  { text: "sɛn", ok: true },
];

export default function SpeakingScreen({ navigation }: Props) {
  const [checked, setChecked] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <Screen scroll={false} style={styles.container}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 }}>
        <Text style={styles.question}>Practice Saying: "{TARGET_PHRASE}"</Text>
        <TouchableOpacity
          style={{ padding: 6, backgroundColor: theme.colors.primaryLight, borderRadius: 20 }}
          onPress={() => speakText(TARGET_PHRASE)}
        >
          <Ionicons name="volume-high" size={22} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>
      <Text style={styles.subQuestion}>How are you?</Text>

      <TouchableOpacity
        style={styles.micCircle}
        onPress={() => setChecked(true)}
      >
        <Ionicons name="chatbubbles" size={36} color={theme.colors.primary} />
      </TouchableOpacity>

      <Text style={styles.micInstruction}>
        {checked ? "Phrase Evaluated!" : 'Tap icon to practice pronunciation'}
      </Text>

      {checked && (
        <View style={styles.resultCard}>
          <Text style={styles.score}>92%</Text>
          <Text style={styles.scoreLabel}>Pronunciation Accuracy Score</Text>

          <View style={styles.phonemeRow}>
            {PHONEMES.map((p) => (
              <View
                key={p.text}
                style={[styles.phoneme, p.ok ? styles.phonemeOk : styles.phonemeWarn]}
              >
                <Text style={{ fontSize: 13, fontWeight: "600", color: p.ok ? "#065F46" : "#991B1B" }}>
                  {p.text}
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={{ marginVertical: 6 }} onPress={() => setModalVisible(true)}>
            <Text style={[styles.tip, { textDecorationLine: "underline" }]}>💡 Tip: Soft "T" sound on "te" (Tap for details)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>
        </View>
      )}

      <ThemedModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        variant="info"
        title="Pronunciation Tip"
        subtitle="Great effort! Here is how to perfect your Ghanaian Twi pronunciation."
        correctAnswerText='Phoneme "te" — expected soft T sound'
        explanation='Tip: Ghana Twi phoneme "te" is pronounced with a softer dental touch, not an aspirated English "T".'
        primaryButtonText="Got It"
        onPrimaryPress={() => setModalVisible(false)}
      />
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
    fontSize: theme.typography.fontSize.xxl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    textAlign: "center",
    marginTop: theme.spacing.xl,
  },
  subQuestion: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginBottom: theme.spacing.xl,
  },
  micCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.sm,
    elevation: 3,
  },
  micRecording: {
    backgroundColor: "#FEE2E2",
    borderColor: theme.colors.danger,
  },
  micInstruction: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    fontWeight: theme.typography.fontWeight.medium,
  },
  resultCard: {
    width: "100%",
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    alignItems: "center",
    elevation: 2,
  },
  waveRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    justifyContent: "center",
    height: 24,
    marginBottom: 10,
  },
  waveBar: {
    width: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.primary,
  },
  score: {
    fontSize: 32,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
    textAlign: "center",
  },
  scoreLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginBottom: 10,
  },
  transcribedText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.primary,
    fontStyle: "italic",
    marginBottom: 12,
  },
  phonemeRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 10,
  },
  phoneme: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.sm,
  },
  phonemeOk: {
    backgroundColor: "#D1FAE5",
  },
  phonemeWarn: {
    backgroundColor: "#FEE2E2",
  },
  tip: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.danger,
    textAlign: "center",
    marginBottom: 16,
  },
  continueBtn: {
    width: "100%",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    alignItems: "center",
  },
  continueText: {
    color: "#FFFFFF",
    fontWeight: theme.typography.fontWeight.bold,
    fontSize: theme.typography.fontSize.md,
  },
});
