import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { LearningStackParamList } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";

type Props = NativeStackScreenProps<LearningStackParamList, "Listening">;

// Demo content — wire this up to real audio clips once vocabulary.audio_url is populated.
const OPTIONS = ["Medaase", "Maakye", "Wo ho te sɛn?", "Yɛfrɛ me"];
const CORRECT = "Wo ho te sɛn?";

export default function ListeningScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <Screen scroll={false} style={{ padding: 20, justifyContent: "center" }}>
      <Text style={styles.question}>Tap the word you hear</Text>

      <TouchableOpacity style={styles.bigAudioBtn}>
        <Ionicons name="headset-outline" size={26} color={colors.gold} />
      </TouchableOpacity>
      <Text style={styles.caption}>Native speaker — Kumasi dialect</Text>

      <View style={styles.choiceGrid}>
        {OPTIONS.map((opt) => {
          const isCorrectPick = selected === opt && opt === CORRECT;
          return (
            <TouchableOpacity
              key={opt}
              style={[styles.choice, isCorrectPick && styles.choiceCorrect]}
              onPress={() => setSelected(opt)}
            >
              <Text style={[styles.choiceText, isCorrectPick && { color: "#6EDBA9" }]}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ marginTop: 20 }}>
        <View style={styles.xpLabelRow}>
          <Text style={styles.xpLabel}>Accuracy</Text>
          <Text style={[styles.xpLabel, { color: colors.gold }]}>84%</Text>
        </View>
        <View style={styles.xpTrack}>
          <View style={[styles.xpFill, { width: "84%" }]} />
        </View>
      </View>

      {selected === CORRECT && (
        <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      )}
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  question: { fontSize: 15, fontWeight: "600", color: colors.pearl, textAlign: "center", marginBottom: 16 },
  bigAudioBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(212,168,67,0.15)",
    borderWidth: 1.5,
    borderColor: colors.gold,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  caption: { fontSize: 11, color: colors.slate, textAlign: "center", marginBottom: 16 },
  choiceGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "space-between" },
  choice: {
    width: "48%",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.15)",
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: "center",
  },
  choiceCorrect: { backgroundColor: "rgba(45,174,116,0.12)", borderColor: colors.success },
  choiceText: { fontSize: 13, color: colors.pearl, textAlign: "center" },
  xpLabelRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  xpLabel: { fontSize: 11, color: colors.slate },
  xpTrack: { height: 6, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 3 },
  xpFill: { height: 6, backgroundColor: colors.gold, borderRadius: 3 },
  continueBtn: { backgroundColor: colors.gold, borderRadius: radius.md, paddingVertical: 14, alignItems: "center", marginTop: 20 },
  continueText: { color: colors.navy, fontWeight: "700" },
});
}
