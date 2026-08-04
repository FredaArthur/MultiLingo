export type LanguageCode = "twi" | "ga" | "ewe" | "dagbani" | "hausa";

export interface Language {
  id: string;
  code: LanguageCode;
  name: string;
  description: string | null;
}

export interface SkillNode {
  id: string;
  language_id: string;
  title: string;
  description: string | null;
  order_index: number;
  unlock_threshold_xp: number;
}

export interface Lesson {
  id: string;
  skill_node_id: string;
  title: string;
  lesson_type: "Vocabulary" | "Conversation" | "Listening" | "Speaking" | "Story";
  difficulty: number;
  order_index: number;
  audio_url: string | null;
}

export interface VocabularyItem {
  id: string;
  lesson_id: string | null;
  word: string;
  translation_en: string;
  phonetic: string | null;
  audio_url: string | null;
  category: string | null;
  cultural_note: string | null;
  example_sentence: string | null;
}

export interface QuizQuestion {
  id: string;
  question_text: string;
  options: string[];
  correct_option?: string;
}

export interface User {
  id: string;
  display_name: string;
  email: string;
  role: "LEARNER" | "ADMIN";
  selected_language: string | null;
  daily_goal_minutes: number;
  xp_total: number;
  streak_count: number;
  avatar_url: string | null;
  created_at?: string;
}

// Auth / onboarding flow (shown without the orb nav)
export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  VerifyRegistration: { fullName: string; email: string; password: string };
  ForgotPassword: undefined;
  ResetPassword: { email: string };
  LanguagePicker: undefined;
  DailyGoal: { languageCode: LanguageCode };
  AdminPanel: undefined;
};

// Top-level destinations reachable from the orb nav
export type OrbStackParamList = {
  Dashboard: undefined;
  SkillTree: undefined;
  Translate: undefined;
  Leaderboard: undefined;
  Profile: undefined;
};

// Drill-down screens pushed on top of the orb screens (no orb shown)
export type LearningStackParamList = {
  LessonPlayer: { lessonId: string; lessonTitle: string };
  Listening: { lessonId: string; lessonTitle: string };
  Speaking: { lessonId: string; lessonTitle: string };
  CulturalCard: { lessonId: string };
  StoryMode: { lessonId: string };
  Settings: undefined;
  Notifications: undefined;
  Premium: undefined;
  AdminPanel: undefined;
};

export type RootStackParamList = AuthStackParamList & OrbStackParamList & LearningStackParamList;
