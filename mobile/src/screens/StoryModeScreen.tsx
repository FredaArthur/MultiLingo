import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "../components/ui";
import { useTheme } from "../context/ThemeContext";
import { speakText } from "../utils/audio";
import { theme } from "../theme/theme";

interface DialogueLine {
  speaker: string;
  role: "visitor" | "local";
  textLocal: string;
  phonetic: string;
  textEn: string;
  hint?: string;
}

interface Chapter {
  id: number;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  context: string;
  dialogue: DialogueLine[];
  xp: number;
}

const VISITOR_STORY_CHAPTERS: Chapter[] = [
  {
    id: 1,
    icon: "airplane-outline",
    title: "Chapter 1 · Airport Arrival",
    subtitle: "Kotoka International Airport, Accra",
    context: "You just landed at Kotoka Airport in Accra. You walk outside the arrivals terminal looking for a taxi to head to a famous Ghanaian restaurant.",
    xp: 25,
    dialogue: [
      {
        speaker: "Visitor",
        role: "visitor",
        textLocal: "Akwaaba! Mesrɛ wo, hene na metumi anya taksi kɔ aduanebea no?",
        phonetic: "ah-kwah-bah! meh-sreh woh, heh-neh nah meh-too-mee ah-nyah tahk-see koh ah-dwah-neh-bee-ah noh?",
        textEn: "Hello! Please, where can I get a taxi to the restaurant?",
        hint: "Tap speaker icon to hear pronunciation",
      },
      {
        speaker: "Airport Staff",
        role: "local",
        textLocal: "Nante kɔ abonten, taksi gyinabea no wɔ aborɔnoma no anim.",
        phonetic: "nahn-teh koh ah-bohn-ten, tahk-see jee-nah-bee-ah noh woh ah-boh-roh-noh-mah noh ah-neem.",
        textEn: "Walk outside, the taxi rank is right in front of the main terminal building.",
      },
    ],
  },
  {
    id: 2,
    icon: "car-outline",
    title: "Chapter 2 · Taxi Ride to Osu",
    subtitle: "On the Road to the Restaurant",
    context: "You get into the taxi and tell the driver your target destination in Osu.",
    xp: 25,
    dialogue: [
      {
        speaker: "Visitor",
        role: "visitor",
        textLocal: "Mesrɛ wo, fa me kɔ Ghanaian aduanebea pa no wɔ Osu.",
        phonetic: "meh-sreh woh, fah meh koh gah-nah-ee-ahn ah-dwah-neh-bee-ah pah noh woh oh-soo.",
        textEn: "Please take me to the good Ghanaian restaurant in Osu.",
      },
      {
        speaker: "Taxi Driver",
        role: "local",
        textLocal: "Yoo! Ɛbɛfa simma du-num. Ɛte sɛn?",
        phonetic: "yoh! eh-beh-fah neem-mah doo-noom. eh-teh sen?",
        textEn: "Okay! It will take about 15 minutes. How is that?",
      },
      {
        speaker: "Visitor",
        role: "visitor",
        textLocal: "Ɛyɛ! Medaase pii.",
        phonetic: "eh-yeh! meh-dah-seh pee.",
        textEn: "That is fine! Thank you very much.",
      },
    ],
  },
  {
    id: 3,
    icon: "restaurant-outline",
    title: "Chapter 3 · Restaurant Reservation",
    subtitle: "Arriving at Buka Restaurant, Osu",
    context: "You arrive at the restaurant host desk and ask to reserve a dining table for two people.",
    xp: 30,
    dialogue: [
      {
        speaker: "Visitor",
        role: "visitor",
        textLocal: "Mema wo maha! Mesrɛ wo, mpe pɛ nkonnwa mmienu ma yɛn.",
        phonetic: "meh-mah woh mah-hah! meh-sreh woh, m-peh peh n-kohn-wah m-mee-eh-noo mah yen.",
        textEn: "Good afternoon! Please, I would like to reserve a table for two people.",
      },
      {
        speaker: "Receptionist",
        role: "local",
        textLocal: "Akwaaba! Yɛwɔ apedwa pa wɔ fie anaa abonten. Ɛhe na wopɛ?",
        phonetic: "ah-kwah-bah! yeh-woh ah-peh-dwah pah woh fee-eh ah-nah ah-bohn-ten. eh-heh nah woh-peh?",
        textEn: "Welcome! We have a nice table inside or outside on the terrace. Which do you prefer?",
      },
      {
        speaker: "Visitor",
        role: "visitor",
        textLocal: "Yɛpɛ abonten mframa pa no.",
        phonetic: "yeh-peh ah-bohn-ten m-frah-mah pah noh.",
        textEn: "We prefer outside in the cool breeze.",
      },
    ],
  },
  {
    id: 4,
    icon: "fast-food-outline",
    title: "Chapter 4 · Ordering Local Fufu & Drinks",
    subtitle: "Seated at the Terrace Table",
    context: "The waiter comes over to take your food and beverage order.",
    xp: 30,
    dialogue: [
      {
        speaker: "Waiter",
        role: "local",
        textLocal: "Ɛdeɛn na mobɛnom ne deɛn na mobɛdi?",
        phonetic: "eh-dehn nah moh-beh-nohm neh dehn nah moh-beh-dee?",
        textEn: "What would you like to drink and what will you eat?",
      },
      {
        speaker: "Visitor",
        role: "visitor",
        textLocal: "Mesrɛ wo, fa nsuo kyenkyen ne fufu ne nkwan ma yɛn.",
        phonetic: "meh-sreh woh, fah n-soo-oh kyen-kyen neh foo-foo neh n-kwahn mah yen.",
        textEn: "Please bring us cold water and fufu with light soup.",
      },
      {
        speaker: "Waiter",
        role: "local",
        textLocal: "Yoo! Ɛbɛbue seesei ara. Mma wo kɔm nkyɛ!",
        phonetic: "yoh! eh-beh-boo-eh seh-seh-ee ah-rah. m-mah woh kohm n-kyeh!",
        textEn: "Okay! It will be ready right away. Enjoy your food!",
      },
    ],
  },
  {
    id: 5,
    icon: "card-outline",
    title: "Chapter 5 · Bill & Departure",
    subtitle: "Finishing Your Meal & Compliments",
    context: "You finish eating your delicious meal and request the bill before departing.",
    xp: 40,
    dialogue: [
      {
        speaker: "Visitor",
        role: "visitor",
        textLocal: "Mesrɛ wo, aduane no yɛ dɛ pii! Sika no yɛ sɛn?",
        phonetic: "meh-sreh woh, ah-dwah-neh noh yeh deh pee! see-kah noh yeh sen?",
        textEn: "Please, the food was very delicious! How much is the bill?",
      },
      {
        speaker: "Waiter",
        role: "local",
        textLocal: "Sika no yɛ cedi bɛyɛ aduasa-num. Medaase pii!",
        phonetic: "see-kah noh yeh seh-dee beh-yeh ah-dwah-sah-noom. meh-dah-seh pee!",
        textEn: "The bill is 150 Cedis. Thank you very much!",
      },
      {
        speaker: "Visitor",
        role: "visitor",
        textLocal: "Medaase pii! Nante yie, yɛbehia bio!",
        phonetic: "meh-dah-seh pee! nahn-teh yee-eh, yeh-be-hee-ah bee-oh!",
        textEn: "Thank you very much! Goodbye, see you again!",
      },
    ],
  },
];

export default function StoryModeScreen() {
  const { colors } = useTheme();
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [completedChapters, setCompletedChapters] = useState<number[]>([]);
  const [totalXp, setTotalXp] = useState(0);

  const chapter = VISITOR_STORY_CHAPTERS[currentChapterIndex];

  function handleNextChapter() {
    if (!completedChapters.includes(chapter.id)) {
      setCompletedChapters((prev) => [...prev, chapter.id]);
      setTotalXp((prev) => prev + chapter.xp);
    }

    if (currentChapterIndex < VISITOR_STORY_CHAPTERS.length - 1) {
      setCurrentChapterIndex((prev) => prev + 1);
    } else {
      Alert.alert(
        "🎉 Story Journey Completed!",
        `Amazing work! You completed the full Airport to Restaurant Visitor Journey and earned ${totalXp + chapter.xp} XP!`
      );
    }
  }

  return (
    <Screen scroll={true}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Chapter Header Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
          {VISITOR_STORY_CHAPTERS.map((ch, idx) => {
            const isActive = idx === currentChapterIndex;
            const isDone = completedChapters.includes(ch.id);
            return (
              <TouchableOpacity
                key={ch.id}
                style={[
                  styles.tabChip,
                  isActive && styles.tabChipActive,
                  isDone && styles.tabChipDone,
                ]}
                onPress={() => setCurrentChapterIndex(idx)}
              >
                <Ionicons
                  name={ch.icon}
                  size={16}
                  color={isActive ? "#FFFFFF" : isDone ? "#10B981" : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.tabChipText,
                    isActive && styles.tabChipTextActive,
                    isDone && styles.tabChipTextDone,
                  ]}
                >
                  Ch {ch.id}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Scene Context Banner */}
        <View style={styles.sceneBox}>
          <View style={styles.sceneHeaderRow}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name={chapter.icon} size={22} color={colors.gold} />
              <Text style={styles.sceneMeta}>{chapter.title}</Text>
            </View>
            <View style={styles.xpBadge}>
              <Text style={styles.xpBadgeText}>+{chapter.xp} XP</Text>
            </View>
          </View>

          <Text style={styles.chapterSubtitle}>{chapter.subtitle}</Text>
          <Text style={styles.sceneText}>{chapter.context}</Text>
        </View>

        {/* Dialogue Flow */}
        <Text style={styles.sectionTitle}>Interactive Dialogue</Text>

        {chapter.dialogue.map((line, idx) => (
          <View
            key={idx}
            style={[
              styles.dialogueCard,
              line.role === "visitor" ? styles.visitorCard : styles.localCard,
            ]}
          >
            <View style={styles.speakerRow}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Ionicons
                  name={line.role === "visitor" ? "person-circle" : "chatbubble-ellipses"}
                  size={20}
                  color={line.role === "visitor" ? colors.primary : colors.gold}
                />
                <Text style={styles.speakerName}>{line.speaker}</Text>
              </View>

              {/* TTS Audio Play Button */}
              <TouchableOpacity
                style={styles.audioBtn}
                onPress={() => speakText(line.textLocal)}
              >
                <Ionicons name="volume-high" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.dialogueLocal}>"{line.textLocal}"</Text>
            <Text style={styles.dialoguePhonetic}>🗣️ {line.phonetic}</Text>
            <Text style={styles.dialogueEn}>🇬🇧 {line.textEn}</Text>

            {line.hint && <Text style={styles.hintText}>💡 {line.hint}</Text>}
          </View>
        ))}

        {/* Action Controls */}
        <View style={styles.footerRow}>
          <Text style={styles.progressText}>
            Chapter {currentChapterIndex + 1} of {VISITOR_STORY_CHAPTERS.length}
          </Text>

          <TouchableOpacity style={styles.nextBtn} onPress={handleNextChapter}>
            <Text style={styles.nextBtnText}>
              {currentChapterIndex < VISITOR_STORY_CHAPTERS.length - 1
                ? "Next Chapter →"
                : "Complete Story 🎉"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    paddingBottom: 40,
  },
  tabScroll: {
    marginBottom: theme.spacing.md,
  },
  tabChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: 8,
  },
  tabChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  tabChipDone: {
    borderColor: "#10B981",
    backgroundColor: "#D1FAE5",
  },
  tabChipText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: "600",
    color: theme.colors.textSecondary,
  },
  tabChipTextActive: {
    color: "#FFFFFF",
  },
  tabChipTextDone: {
    color: "#065F46",
  },
  sceneBox: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    elevation: 2,
  },
  sceneHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  sceneMeta: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: "700",
    color: theme.colors.textPrimary,
  },
  xpBadge: {
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  xpBadgeText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  chapterSubtitle: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginBottom: 10,
    fontWeight: "500",
  },
  sceneText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textPrimary,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  dialogueCard: {
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    elevation: 1,
  },
  visitorCard: {
    backgroundColor: "#EFF6FF",
    borderColor: "#BFDBFE",
    marginLeft: 12,
  },
  localCard: {
    backgroundColor: "#FEF3C7",
    borderColor: "#FDE68A",
    marginRight: 12,
  },
  speakerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  speakerName: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: "700",
    color: theme.colors.textPrimary,
  },
  audioBtn: {
    padding: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    elevation: 1,
  },
  dialogueLocal: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  dialoguePhonetic: {
    fontSize: theme.typography.fontSize.xs,
    color: "#059669",
    marginBottom: 4,
    fontStyle: "italic",
  },
  dialogueEn: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  hintText: {
    fontSize: 10,
    color: theme.colors.primary,
    marginTop: 6,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  progressText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: "600",
  },
  nextBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.md,
  },
  nextBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: theme.typography.fontSize.sm,
  },
});
