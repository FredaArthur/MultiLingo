import React, { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { apiClient, AUDIO_BASE_URL } from "../api/client";
import { VocabularyItem } from "../types";
import { playRemoteAudio } from "../utils/audio";

interface Tile {
  id: string; // unique per tile, since a word can repeat a letter
  letter: string;
  used: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildTiles(word: string): Tile[] {
  const letters = word.replace(/\s/g, "").split("");
  const shuffled = shuffle(letters);
  // Guard against an already-correct order on a shuffle of very short words.
  if (shuffled.join("") === letters.join("") && letters.length > 1) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }
  return shuffled.map((letter, i) => ({ id: `${letter}-${i}`, letter, used: false }));
}

export default function WordGameScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [pool, setPool] = useState<VocabularyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState<VocabularyItem | null>(null);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [answer, setAnswer] = useState<{ tileId: string; letter: string }[]>([]);
  const [status, setStatus] = useState<"playing" | "correct" | "wrong">("playing");
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);

  useEffect(() => {
    const languageCode = user?.selected_language || "twi";
    apiClient
      .get<VocabularyItem[]>(`/languages/${languageCode}/vocabulary`)
      .then((res) => {
        // Only words short/clean enough to make a fair tile game (skip multi-word phrases).
        const usable = res.data.filter((v) => v.word && !v.word.includes(" ") && v.word.length >= 3 && v.word.length <= 10);
        setPool(usable.length > 0 ? usable : res.data);
      })
      .finally(() => setLoading(false));
  }, [user?.selected_language]);

  const startRound = useCallback(
    (words: VocabularyItem[]) => {
      if (words.length === 0) return;
      const word = words[Math.floor(Math.random() * words.length)];
      setCurrent(word);
      setTiles(buildTiles(word.word));
      setAnswer([]);
      setStatus("playing");
    },
    []
  );

  useEffect(() => {
    if (!loading && pool.length > 0 && !current) {
      startRound(pool);
    }
  }, [loading, pool, current, startRound]);

  function tapTile(tile: Tile) {
    if (status !== "playing" || tile.used) return;
    const nextAnswer = [...answer, { tileId: tile.id, letter: tile.letter }];
    setAnswer(nextAnswer);
    setTiles((prev) => prev.map((t) => (t.id === tile.id ? { ...t, used: true } : t)));

    if (!current) return;
    const target = current.word.replace(/\s/g, "");
    if (nextAnswer.length === target.length) {
      const built = nextAnswer.map((a) => a.letter).join("");
      if (built.toLowerCase() === target.toLowerCase()) {
        setStatus("correct");
        setScore((s) => s + 1);
      } else {
        setStatus("wrong");
      }
    }
  }

  function undoLast() {
    if (status !== "playing" || answer.length === 0) return;
    const last = answer[answer.length - 1];
    setAnswer(answer.slice(0, -1));
    setTiles((prev) => prev.map((t) => (t.id === last.tileId ? { ...t, used: false } : t)));
  }

  function nextRound() {
    setRound((r) => r + 1);
    setCurrent(null); // triggers the effect above to pick a new word
  }

  function playAudio() {
    if (!current?.audio_url) return;
    playRemoteAudio(`${AUDIO_BASE_URL}${current.audio_url}`);
  }

  if (loading) {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.gold} />
        </View>
      </Screen>
    );
  }

  if (pool.length === 0 || !current) {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <Text style={{ color: colors.slate }}>No vocabulary available yet to build a game from.</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll={false} style={{ padding: 20 }}>
      <View style={styles.scoreRow}>
        <Text style={styles.scoreText}>Round {round}</Text>
        <Text style={styles.scoreText}>Score: {score}</Text>
      </View>

      <View style={styles.promptCard}>
        <Text style={styles.promptLabel}>Spell the word for</Text>
        <View style={styles.promptRow}>
          <Text style={styles.promptWord}>{current.translation_en}</Text>
          {current.audio_url && (
            <TouchableOpacity onPress={playAudio} style={styles.audioBtn}>
              <Ionicons name="volume-high" size={16} color={colors.gold} />
            </TouchableOpacity>
          )}
        </View>
        {current.phonetic && <Text style={styles.promptPhonetic}>{current.phonetic}</Text>}
      </View>

      <View style={styles.answerRow}>
        {current.word.replace(/\s/g, "").split("").map((_, i) => (
          <View key={i} style={[styles.answerSlot, answer[i] && styles.answerSlotFilled]}>
            <Text style={styles.answerSlotText}>{answer[i]?.letter || ""}</Text>
          </View>
        ))}
      </View>

      {status === "correct" && (
        <View style={{ backgroundColor: colors.successBg, padding: 10, borderRadius: radius.md, borderWidth: 1, borderColor: colors.success, marginBottom: 12, alignItems: "center" }}>
          <Text style={{ color: colors.success, fontWeight: "700", fontSize: 13 }}>✓ Correct! Well done.</Text>
        </View>
      )}
      {status === "wrong" && (
        <View style={{ backgroundColor: colors.dangerBg, padding: 12, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.danger, marginBottom: 12, alignItems: "center" }}>
          <Text style={{ color: colors.danger, fontWeight: "700", fontSize: 14 }}>❌ Incorrect Answer</Text>
          <Text style={{ color: colors.pearl, fontSize: 13, marginTop: 4 }}>
            The correct spelling is: <Text style={{ color: colors.gold, fontWeight: "700" }}>{current.word}</Text>
          </Text>
        </View>
      )}

      <View style={styles.tileGrid}>
        {tiles.map((tile) => (
          <TouchableOpacity
            key={tile.id}
            style={[styles.tile, tile.used && styles.tileUsed]}
            onPress={() => tapTile(tile)}
            disabled={tile.used || status !== "playing"}
          >
            <Text style={styles.tileText}>{tile.letter.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.ghostBtn} onPress={undoLast} disabled={status !== "playing" || answer.length === 0}>
          <Text style={styles.ghostBtnText}>Undo</Text>
        </TouchableOpacity>
        {status !== "playing" && (
          <TouchableOpacity style={styles.nextBtn} onPress={nextRound}>
            <Text style={styles.nextBtnText}>Next word</Text>
          </TouchableOpacity>
        )}
      </View>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    scoreRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
    scoreText: { fontSize: 12, color: colors.slate, fontWeight: "600" },
    promptCard: {
      backgroundColor: colors.overlayWhite05,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: 18,
      alignItems: "center",
      marginBottom: 18,
    },
    promptLabel: { fontSize: 11, color: colors.slate, marginBottom: 4 },
    promptRow: { flexDirection: "row", alignItems: "center", gap: 10 },
    promptWord: { fontSize: 22, fontWeight: "700", color: colors.pearl },
    promptPhonetic: { fontSize: 12, color: colors.slate, fontStyle: "italic", marginTop: 4 },
    audioBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.overlayGold15,
      alignItems: "center",
      justifyContent: "center",
    },
    answerRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 14 },
    answerSlot: {
      width: 34,
      height: 40,
      borderBottomWidth: 2,
      borderBottomColor: colors.borderStrong,
      alignItems: "center",
      justifyContent: "flex-end",
      paddingBottom: 4,
    },
    answerSlotFilled: { borderBottomColor: colors.gold },
    answerSlotText: { fontSize: 20, fontWeight: "700", color: colors.pearl },
    feedback: { fontSize: 13, fontWeight: "600", textAlign: "center", marginBottom: 12 },
    tileGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 20 },
    tile: {
      width: 44,
      height: 44,
      borderRadius: radius.sm,
      backgroundColor: colors.overlayGold12,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      alignItems: "center",
      justifyContent: "center",
    },
    tileUsed: { opacity: 0.25 },
    tileText: { fontSize: 17, fontWeight: "700", color: colors.gold },
    actionsRow: { flexDirection: "row", gap: 10, justifyContent: "center" },
    ghostBtn: {
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: radius.md,
      paddingVertical: 10,
      paddingHorizontal: 20,
    },
    ghostBtnText: { fontSize: 13, color: colors.gold, fontWeight: "600" },
    nextBtn: {
      backgroundColor: colors.gold,
      borderRadius: radius.md,
      paddingVertical: 10,
      paddingHorizontal: 24,
    },
    nextBtnText: { fontSize: 13, color: colors.navy, fontWeight: "700" },
  });
}
