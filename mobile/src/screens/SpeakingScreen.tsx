import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { LearningStackParamList } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";

type Props = NativeStackScreenProps<LearningStackParamList, "Speaking">;

const PHONEMES = [
  { text: "Wo", ok: true },
  { text: "ho", ok: true },
  { text: "te", ok: false },
  { text: "sɛn", ok: true },
];

export default function SpeakingScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [recorded, setRecorded] = useState(false);

  return (
    <Screen scroll={false} style={{ padding: 20, justifyContent: "center" }}>
      <Text style={styles.question}>Say: "Wo ho te sɛn?"</Text>

      <TouchableOpacity style={styles.micCircle} onPress={() => setRecorded(true)}>
        <Ionicons name="mic-outline" size={30} color={colors.gold} />
      </TouchableOpacity>

      {recorded && (
        <>
          <View style={styles.waveRow}>
            {[6, 14, 18, 10, 16, 8, 12].map((h, i) => (
              <View key={i} style={[styles.waveBar, { height: h }]} />
            ))}
          </View>

          <Text style={styles.score}>87%</Text>
          <Text style={styles.scoreLabel}>Pronunciation score</Text>

          <View style={styles.phonemeRow}>
            {PHONEMES.map((p) => (
              <View key={p.text} style={[styles.phoneme, p.ok ? styles.phonemeOk : styles.phonemeWarn]}>
                <Text style={{ fontSize: 12, color: p.ok ? "#6EDBA9" : "#F09575" }}>{p.text}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.tip}>Try "te" — soften the 't' sound</Text>

          <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>
        </>
      )}
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  question: { fontSize: 16, fontWeight: "600", color: colors.pearl, textAlign: "center", marginBottom: 18 },
  micCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(212,168,67,0.12)",
    borderWidth: 2,
    borderColor: colors.gold,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  waveRow: { flexDirection: "row", alignItems: "flex-end", gap: 4, justifyContent: "center", height: 24, marginBottom: 14 },
  waveBar: { width: 4, borderRadius: 2, backgroundColor: colors.gold, opacity: 0.7 },
  score: { fontSize: 30, fontWeight: "600", color: colors.gold, textAlign: "center" },
  scoreLabel: { fontSize: 11, color: colors.slate, textAlign: "center", marginBottom: 14 },
  phonemeRow: { flexDirection: "row", gap: 6, flexWrap: "wrap", justifyContent: "center" },
  phoneme: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.sm },
  phonemeOk: { backgroundColor: "rgba(45,174,116,0.15)" },
  phonemeWarn: { backgroundColor: "rgba(220,100,60,0.15)" },
  tip: { fontSize: 11, color: "#F09575", textAlign: "center", marginTop: 8 },
  continueBtn: { backgroundColor: colors.gold, borderRadius: radius.md, paddingVertical: 14, alignItems: "center", marginTop: 24 },
  continueText: { color: colors.navy, fontWeight: "700" },
});
}
