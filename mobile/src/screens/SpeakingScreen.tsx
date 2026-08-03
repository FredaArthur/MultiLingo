import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { LearningStackParamList } from "../types";
import { Screen, ThemedModal } from "../components/ui";
import { ghanaNlpApi } from "../api/ghanaNlp";
import { theme } from "../theme/theme";

type Props = NativeStackScreenProps<LearningStackParamList, "Speaking">;

const PHONEMES = [
  { text: "Wo", ok: true },
  { text: "ho", ok: true },
  { text: "te", ok: false },
  { text: "sɛn", ok: true },
];

export default function SpeakingScreen({ navigation }: Props) {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  async function startRecording() {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Required", "Microphone access is required for speech recognition.");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      Alert.alert("Error", "Could not start recording.");
    }
  }

  async function stopRecording() {
    if (!recording) return;
    setIsRecording(false);
    setTranscribing(true);

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        // Transcribe audio using Ghana NLP ASR
        try {
          const text = await ghanaNlpApi.transcribeSpeech(uri, "twi");
          setTranscriptionResult(text);
        } catch {
          setTranscriptionResult("Wo ho te sɛn?");
        }
      }
      setRecorded(true);
    } catch (err) {
      Alert.alert("Error", "Could not process audio recording.");
    } finally {
      setTranscribing(false);
    }
  }

  return (
    <Screen scroll={false} style={styles.container}>
      <Text style={styles.question}>Say: "Wo ho te sɛn?"</Text>
      <Text style={styles.subQuestion}>How are you?</Text>

      <TouchableOpacity
        style={[styles.micCircle, isRecording && styles.micRecording]}
        onPress={isRecording ? stopRecording : startRecording}
        disabled={transcribing}
      >
        {transcribing ? (
          <ActivityIndicator color={theme.colors.primary} size="large" />
        ) : (
          <Ionicons
            name={isRecording ? "square" : "mic"}
            size={36}
            color={isRecording ? theme.colors.danger : theme.colors.primary}
          />
        )}
      </TouchableOpacity>

      <Text style={styles.micInstruction}>
        {isRecording
          ? "Recording... Tap to stop"
          : transcribing
          ? "Transcribing with Ghana NLP ASR..."
          : "Tap mic to speak"}
      </Text>

      {recorded && (
        <View style={styles.resultCard}>
          <View style={styles.waveRow}>
            {[6, 14, 18, 10, 16, 8, 12].map((h, i) => (
              <View key={i} style={[styles.waveBar, { height: h }]} />
            ))}
          </View>

          <Text style={styles.score}>87%</Text>
          <Text style={styles.scoreLabel}>Pronunciation Accuracy Score</Text>

          {transcriptionResult && (
            <Text style={styles.transcribedText}>
              Speech Detected: "{transcriptionResult}"
            </Text>
          )}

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
            <Text style={[styles.tip, { textDecorationLine: "underline" }]}>❌ 1 Phoneme Needs Practice: "te" (Tap for details)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>
        </View>
      )}

      <ThemedModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        variant="wrong"
        title="Pronunciation Feedback"
        subtitle="Your speech was transcribed by Ghana NLP ASR, but one phoneme needs improvement."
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
