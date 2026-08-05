import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LearningStackParamList, QuizQuestion, VocabularyItem } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";
import { apiClient, AUDIO_BASE_URL } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { playRemoteAudio, speakText } from "../utils/audio";
import Svg, { Circle } from "react-native-svg";

type Props = NativeStackScreenProps<LearningStackParamList, "LessonPlayer">;
type Phase = "teach" | "quiz";

const XP_PER_VOCAB_WORD = 5;
const XP_PER_CORRECT_ANSWER = 10;



function ScoreRing({ percent, colors }: { percent: number; colors: Palette }) {
  const size = 140;
  const strokeWidth = 10;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.overlayWhite08} strokeWidth={strokeWidth} fill="none" />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={colors.gold}
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={`${circumference} ${circumference}`}
        strokeDashoffset={offset}
        strokeLinecap="round"
        rotation="-90"
        origin={`${size / 2}, ${size / 2}`}
      />
    </Svg>
  );
}


export default function LessonPlayerScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const { refreshUser } = useAuth();
  const styles = makeStyles(colors);
  const { lessonId, lessonTitle } = route.params;

  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quizId, setQuizId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [finishing, setFinishing] = useState(false);

  const [phase, setPhase] = useState<Phase>("teach");
  const [vocabIndex, setVocabIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  // { questionId: selectedOption } for every question answered so far —
  // sent to the backend at the end for real server-side scoring.
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [completeVisible, setCompleteVisible] = useState(false);
  const [completeStats, setCompleteStats] = useState<{ xp: number; score: number; total: number } | null>(null);

const autoFinishedRef = useRef(false);

  useEffect(() => {
    navigation.setOptions({ title: lessonTitle });
    // Reset everything up front — without this, navigating between lessons
    // while this screen stays mounted (e.g. tapping a different skill node)
    // can leave stale phase/quizIndex/answers from the PREVIOUS lesson in
    // place, which then mismatches the newly-loaded questions array and
    // crashes trying to read questions[quizIndex] when it's out of bounds.
    setLoading(true);
    setPhase("teach");
    setVocabIndex(0);
    setQuizIndex(0);
    setSelected(null);
    setShowFeedback(false);
    setAnswers({});
    setVocabulary([]);
    setQuestions([]);
    setQuizId(null);
    autoFinishedRef.current = false;

    Promise.all([
      apiClient.get(`/lessons/${lessonId}`),
      apiClient.get(`/lessons/${lessonId}/quiz`).catch(() => ({ data: { quiz: null, questions: [] } })),
    ])
      .then(([lessonRes, quizRes]) => {
        const vocab = lessonRes.data.vocabulary || [];
        const qs = quizRes.data.questions || [];
        setVocabulary(vocab);
        setQuestions(qs);
        setQuizId(quizRes.data.quiz?.id || null);
        // If there's no vocabulary to teach, jump straight to whichever
        // phase actually has content.
        if (vocab.length === 0) {
          setPhase("quiz");
        }
      })
      .catch(() => {
        setVocabulary([]);
        setQuestions([]);
      })
      .finally(() => setLoading(false));
  }, [lessonId]);

useEffect(() => {
    if (!loading && phase === "quiz" && (questions.length === 0 || !questions[quizIndex]) && !autoFinishedRef.current) {
      autoFinishedRef.current = true;
      finishLesson();
    }
  }, [loading, phase, questions, quizIndex]);

  if (loading) {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.gold} />
        </View>
      </Screen>
    );
  }

  if (vocabulary.length === 0 && questions.length === 0) {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <Text style={{ color: colors.slate }}>No content set up for this lesson yet.</Text>
        </View>
      </Screen>
    );
  }

  async function finishLesson() {
    setFinishing(true);
    let quizScore = 0;
    let quizTotal = 0;

    try {
      // Submit collected quiz answers for real server-side scoring — the
      // client never knows which options are correct, so this is the only
      // trustworthy source of truth for how well the lesson went.
      if (quizId && Object.keys(answers).length > 0) {
        const payload = {
          answers: Object.entries(answers).map(([questionId, selectedOption]) => ({ questionId, selectedOption })),
        };
        const { data } = await apiClient.post(`/quizzes/${quizId}/submit`, payload);
        quizScore = data.score;
        quizTotal = data.total;
      }
    } catch {
      // If scoring fails, still let the learner finish — just award vocab XP.
    }

    const xpEarned = vocabulary.length * XP_PER_VOCAB_WORD + quizScore * XP_PER_CORRECT_ANSWER;
    const accuracyScore = quizTotal > 0 ? Math.round((quizScore / quizTotal) * 100) : null;

    try {
      await apiClient.post(`/progress/lessons/${lessonId}/complete`, {
        xpEarned,
        accuracyScore,
      });
      // Pull the freshly-updated xp_total/streak_count into the shared user
      // object — without this, Dashboard/Profile keep showing whatever was
      // cached at login, even though the backend updated correctly.
      await refreshUser();
    } catch {
      // Non-fatal — progress sync failure shouldn't block the learner from finishing.
    }

    setFinishing(false);
    setCompleteStats({ xp: xpEarned, score: quizScore, total: quizTotal });
    setCompleteVisible(true);
  }

  function closeComplete() {
    setCompleteVisible(false);
    navigation.navigate("SkillTree" as never);
  }

  function renderCompleteModal() {
    const pct = completeStats && completeStats.total > 0 ? (completeStats.score / completeStats.total) * 100 : 100;
    const title = pct >= 80 ? "Excellent!" : pct >= 50 ? "Nice work!" : "Lesson complete!";
    return (
      <Modal visible={completeVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWrap}>
              <Ionicons name="trophy" size={36} color={colors.navy} />
            </View>
            <Text style={styles.modalTitle}>{title}</Text>

            <View style={{ alignItems: "center", justifyContent: "center", marginVertical: 20 }}>
              <ScoreRing percent={pct} colors={colors} />
              <View style={{ position: "absolute" }}>
                <Text style={styles.ringScoreText}>
                  {completeStats && completeStats.total > 0 ? `${completeStats.score}/${completeStats.total}` : "✓"}
                </Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{completeStats?.xp ?? 0}</Text>
                <Text style={styles.statLabel}>XP EARNED</Text>
              </View>
              <View style={styles.statBoxDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{Math.round(pct)}%</Text>
                <Text style={styles.statLabel}>ACCURACY</Text>
              </View>
            </View>

            <Text style={styles.modalTip}>Keep practicing daily to remember more words!</Text>

            <TouchableOpacity style={styles.modalButton} onPress={closeComplete}>
              <Text style={styles.modalButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  function nextVocabCard() {
    if (vocabIndex < vocabulary.length - 1) {
      setVocabIndex((i) => i + 1);
    } else if (questions.length > 0) {
      setPhase("quiz");
    } else {
      finishLesson();
    }
  }

  function pickOption(opt: string) {
    if (showFeedback) return;
    setSelected(opt);
    setShowFeedback(true);
    setAnswers((prev) => ({ ...prev, [question.id]: opt }));
  }

  function nextQuestion() {
    setShowFeedback(false);
    setSelected(null);
    if (quizIndex < questions.length - 1) {
      setQuizIndex((i) => i + 1);
    } else {
      finishLesson();
    }
  }

  // ---------- Teaching phase: one vocabulary flashcard at a time ----------
  if (phase === "teach") {
    const item = vocabulary[vocabIndex];
    return (
      <>
        <Screen scroll={false} style={{ padding: 20, justifyContent: "center" }}>
        <View style={styles.dots}>
          {vocabulary.map((_, i) => (
            <View key={i} style={[styles.dot, i < vocabIndex && styles.dotDone, i === vocabIndex && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.flashcard}>
          <TouchableOpacity
            style={{ alignSelf: "flex-end", padding: 8, backgroundColor: colors.surface, borderRadius: 20, marginBottom: 8 }}
            onPress={() => speakText(item.word)}
          >
            <Ionicons name="volume-high" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.flashWord}>{item.word}</Text>
          {item.phonetic && <Text style={styles.flashPhonetic}>{item.phonetic}</Text>}
          <View style={styles.flashDivider} />
          <Text style={styles.flashTranslation}>{item.translation_en}</Text>
          {item.example_sentence && <Text style={styles.flashExample}>{item.example_sentence}</Text>}
          {item.cultural_note && <Text style={styles.flashNote}>{item.cultural_note}</Text>}
        </View>

        <TouchableOpacity style={styles.continueBtn} onPress={nextVocabCard}>
          <Text style={styles.continueText}>
            {vocabIndex < vocabulary.length - 1 ? "Next word" : questions.length > 0 ? "Start quiz" : "Finish lesson"}
          </Text>
        </TouchableOpacity>
      
      </Screen>
        {renderCompleteModal()}
      </>
    );
  }
  // Defensive guard — should be unreachable now that state resets properly
  // per lesson, but this guarantees we never crash trying to read an
  // undefined question if some other edge case slips through.
  

  

  if (phase === "quiz" && (questions.length === 0 || !questions[quizIndex])) {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.gold} />
        </View>
      </Screen>
    );
  }

  // ---------- Quiz phase ----------
  const question = questions[quizIndex];
  return (
      <>
        <Screen scroll={false} style={{ padding: 20, justifyContent: "center" }}>
      <View style={styles.dots}>
        {questions.map((_, i) => (
          <View key={i} style={[styles.dot, i < quizIndex && styles.dotDone, i === quizIndex && styles.dotActive]} />
        ))}
      </View>

      <Text style={styles.question}>{question.question_text}</Text>

      <View style={styles.audioBtn}>
        <Ionicons name="volume-high" size={22} color={colors.gold} />
      </View>

      <View style={styles.choiceGrid}>
        {question.options.map((opt) => {
          const isSelected = selected === opt;
          const isWrong = isSelected && showFeedback && question.correct_option && opt !== question.correct_option;
          const isHighlightCorrect = showFeedback && question.correct_option && opt === question.correct_option;

          let choiceStyle: any = styles.choice;
          let textStyle: any = styles.choiceText;

          if (showFeedback) {
            if (isWrong) {
              choiceStyle = [styles.choice, styles.choiceWrong];
              textStyle = [styles.choiceText, { color: colors.dangerLight, fontWeight: "700" }];
            } else if (isHighlightCorrect) {
              choiceStyle = [styles.choice, styles.choiceCorrect];
              textStyle = [styles.choiceText, { color: colors.successLight, fontWeight: "700" }];
            }
          }

          return (
            <TouchableOpacity
              key={opt}
              style={choiceStyle}
              onPress={() => pickOption(opt)}
              disabled={showFeedback}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 8 }}>
                {showFeedback && isWrong && <Ionicons name="close-circle" size={16} color={colors.danger} />}
                {showFeedback && isHighlightCorrect && <Ionicons name="checkmark-circle" size={16} color={colors.success} />}
                <Text style={textStyle}>{opt}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {showFeedback && (
        <TouchableOpacity
          style={[
            styles.feedback,
            question.correct_option && selected !== question.correct_option
              ? styles.feedbackWrong
              : styles.feedbackCorrect,
          ]}
          onPress={nextQuestion}
          disabled={finishing}
        >
          {finishing ? (
            <ActivityIndicator size="small" color={colors.pearl} />
          ) : (
            <View style={{ alignItems: "center", gap: 4 }}>
              {question.correct_option && selected !== question.correct_option ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Ionicons name="alert-circle" size={18} color={colors.danger} />
                  <Text style={[styles.feedbackTitle, { color: colors.danger }]}>Incorrect Answer</Text>
                </View>
              ) : (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={[styles.feedbackTitle, { color: colors.success }]}>Correct Answer!</Text>
                </View>
              )}

              {question.correct_option && selected !== question.correct_option && (
                <Text style={{ fontSize: 13, color: colors.pearl, fontWeight: "600" }}>
                  Correct option: <Text style={{ color: colors.gold }}>{question.correct_option}</Text>
                </Text>
              )}

              <Text style={styles.feedbackText}>
                {quizIndex < questions.length - 1 ? "Tap to continue →" : "Tap to see your results →"}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      )}
    </Screen>
        {renderCompleteModal()}
      </>
    );
  }
function makeStyles(colors: Palette) {
  return StyleSheet.create({
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    dots: { flexDirection: "row", gap: 4, justifyContent: "center", marginBottom: 16, flexWrap: "wrap" },
    dot: { width: 22, height: 4, borderRadius: 2, backgroundColor: colors.overlayWhite08 },
    dotDone: { backgroundColor: colors.gold },
    dotActive: { backgroundColor: colors.overlayGold15 },
    question: { fontSize: 16, fontWeight: "600", color: colors.pearl, textAlign: "center", marginVertical: 14 },
    audioBtn: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: colors.overlayGold15,
      borderWidth: 1.5,
      borderColor: colors.gold,
      alignSelf: "center",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 20,
    },
    choiceGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "space-between" },
    choice: {
      width: "48%",
      backgroundColor: colors.overlayWhite05,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingVertical: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    choiceSelected: { backgroundColor: colors.overlayGold12, borderColor: colors.success },
    choiceCorrect: { backgroundColor: colors.successBg, borderColor: colors.success },
    choiceWrong: { backgroundColor: colors.dangerBg, borderColor: colors.danger },
    choiceText: { fontSize: 13, color: colors.pearl, textAlign: "center" },
    feedback: {
      marginTop: 20,
      padding: 14,
      borderRadius: radius.md,
      borderWidth: 1.5,
      alignItems: "center",
      justifyContent: "center",
    },
    feedbackCorrect: {
      backgroundColor: colors.successBg,
      borderColor: colors.success,
    },
    feedbackWrong: {
      backgroundColor: colors.dangerBg,
      borderColor: colors.danger,
    },
    feedbackTitle: { fontSize: 14, fontWeight: "700" },
    feedbackText: { fontSize: 12, color: colors.slate, fontWeight: "600", marginTop: 2 },
    flashcard: {
      backgroundColor: colors.overlayWhite05,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingVertical: 32,
      paddingHorizontal: 20,
      alignItems: "center",
    },
    flashWord: { fontSize: 26, fontWeight: "700", color: colors.gold, textAlign: "center" },
    audioSmallBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.overlayGold15,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 10,
    },
    flashPhonetic: { fontSize: 13, color: colors.slate, fontStyle: "italic", marginTop: 6 },
    flashDivider: { width: 40, height: 1, backgroundColor: colors.borderStrong, marginVertical: 16 },
    flashTranslation: { fontSize: 17, color: colors.pearl, textAlign: "center" },
    flashExample: { fontSize: 12, color: colors.slate, textAlign: "center", marginTop: 10, lineHeight: 18 },
    flashNote: { fontSize: 11, color: colors.gold, textAlign: "center", marginTop: 14, opacity: 0.85 },
    continueBtn: {
      marginTop: 24,
      backgroundColor: colors.gold,
      borderRadius: radius.md,
      paddingVertical: 14,
      alignItems: "center",
    },
    continueText: { fontSize: 14, fontWeight: "700", color: colors.navy },

    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: 24 },
    modalCard: { width: "100%", backgroundColor: colors.navy, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderStrong, padding: 24, alignItems: "center" },
    modalIconWrap: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center", marginBottom: 12 },
    modalTitle: { fontSize: 22, fontWeight: "800", color: colors.pearl },
    ringScoreText: { fontSize: 24, fontWeight: "800", color: colors.gold },
    statsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 20, marginBottom: 16 },
    statBox: { alignItems: "center" },
    statBoxDivider: { width: 1, height: 32, backgroundColor: colors.borderStrong },
    statValue: { fontSize: 20, fontWeight: "700", color: colors.pearl },
    statLabel: { fontSize: 10, color: colors.slate, fontWeight: "600", marginTop: 2, letterSpacing: 0.5 },
    modalTip: { fontSize: 12, color: colors.slate, textAlign: "center", marginBottom: 20, paddingHorizontal: 8 },
    modalButton: { backgroundColor: colors.gold, borderRadius: radius.md, paddingVertical: 14, width: "100%", alignItems: "center" },
    modalButtonText: { fontSize: 14, fontWeight: "700", color: colors.navy },
  });
}
