-- MultiLingo database schema (PostgreSQL) — merged version
-- Combines the original quiz/lesson system with the teammate's gamification,
-- translation, and social schema. All primary keys use UUIDs.
-- Run with: psql -U youruser -d multilingo -f schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =========================================
-- USERS
-- =========================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name VARCHAR(100) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'LEARNER',       -- LEARNER | ADMIN
  selected_language VARCHAR(10),                      -- e.g. 'twi', matches languages.code
  daily_goal_minutes INT NOT NULL DEFAULT 10,          -- 5 (casual) | 10 (regular) | 20 (intense)
  xp_total INT NOT NULL DEFAULT 0,
  streak_count INT NOT NULL DEFAULT 0,
  last_active TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================
-- LANGUAGES
-- =========================================
CREATE TABLE IF NOT EXISTS languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(10) UNIQUE NOT NULL,     -- 'twi', 'ga', 'ewe', 'dagbani', 'hausa'
  name VARCHAR(50) NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- =========================================
-- SKILL NODES (the Skill Tree screen's units, e.g. "Greetings", "Numbers")
-- =========================================
CREATE TABLE IF NOT EXISTS skill_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language_id UUID NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  order_index INT NOT NULL DEFAULT 0,
  unlock_threshold_xp INT NOT NULL DEFAULT 0
);

-- =========================================
-- LESSONS (belong to a skill node, not directly to a language)
-- =========================================
CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_node_id UUID NOT NULL REFERENCES skill_nodes(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  lesson_type VARCHAR(30) NOT NULL DEFAULT 'Vocabulary', -- Vocabulary | Conversation | Listening | Speaking | Story
  difficulty INT NOT NULL DEFAULT 1,
  order_index INT NOT NULL DEFAULT 0,
  content_json JSONB,
  audio_url TEXT
);

-- =========================================
-- VOCABULARY
-- Tied to a language always; optionally tied to one lesson (for the
-- flashcard viewer) so it can also be reused as a general word bank
-- for spaced repetition / phrasebook features.
-- =========================================
CREATE TABLE IF NOT EXISTS vocabulary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language_id UUID NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  lesson_id UUID REFERENCES lessons(id) ON DELETE SET NULL,
  word VARCHAR(150) NOT NULL,
  translation_en VARCHAR(150) NOT NULL,
  phonetic VARCHAR(200),
  audio_url TEXT,
  category VARCHAR(50),
  cultural_note TEXT,
  example_sentence TEXT,
  order_index INT NOT NULL DEFAULT 0
);

-- =========================================
-- QUIZZES (kept from the original schema — the mobile Lesson Player
-- screen calls GET /lessons/:id/quiz and POST /quizzes/:id/submit)
-- =========================================
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  title VARCHAR(150) NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  correct_option VARCHAR(150) NOT NULL,
  order_index INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS quiz_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  option_text VARCHAR(150) NOT NULL
);

-- =========================================
-- USER QUIZ ATTEMPTS (submitQuiz writes here)
-- =========================================
CREATE TABLE IF NOT EXISTS user_quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================
-- USER PROGRESS (richer version: status + xp + accuracy)
-- =========================================
CREATE TABLE IF NOT EXISTS user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'not_started', -- not_started | in_progress | completed
  xp_earned INT NOT NULL DEFAULT 0,
  accuracy_score DECIMAL(5,2),
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, lesson_id)
);

-- =========================================
-- SPACED REPETITION ITEMS
-- =========================================
CREATE TABLE IF NOT EXISTS spaced_repetition_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vocabulary_id UUID NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
  next_review_at TIMESTAMPTZ,
  interval_days INT NOT NULL DEFAULT 1,
  ease_factor DECIMAL(3,2) NOT NULL DEFAULT 2.50,
  repetition_count INT NOT NULL DEFAULT 0,
  UNIQUE(user_id, vocabulary_id)
);

-- =========================================
-- BADGES
-- =========================================
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon_url TEXT,
  criteria_json JSONB
);

CREATE TABLE IF NOT EXISTS user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

-- =========================================
-- TRANSLATION HISTORY
-- =========================================
CREATE TABLE IF NOT EXISTS translation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  source_language VARCHAR(20),
  target_language VARCHAR(20),
  source_text TEXT,
  translated_text TEXT,
  audio_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================
-- PHRASEBOOK (user-saved translations)
-- =========================================
CREATE TABLE IF NOT EXISTS phrasebook (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_text TEXT,
  translated_text TEXT,
  source_lang VARCHAR(20),
  target_lang VARCHAR(20),
  audio_url TEXT,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================
-- SOCIAL CONNECTIONS (for the leaderboard / following other learners)
-- =========================================
CREATE TABLE IF NOT EXISTS social_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(follower_id, following_id)
);

-- =========================================
-- VOCABULARY DUELS
-- =========================================
CREATE TABLE IF NOT EXISTS vocabulary_duels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opponent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | active | complete
  winner_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================
-- SEED DATA
-- =========================================
INSERT INTO languages (code, name, description) VALUES
  ('twi', 'Twi', 'A dialect of Akan, widely spoken across Ghana.'),
  ('ga', 'Ga', 'Language of the Ga people, mostly spoken in the Greater Accra Region of Ghana.'),
  ('ewe', 'Ewe', 'Language spoken in the Volta Region of Ghana and parts of Togo.'),
  ('dagbani', 'Dagbani', 'Language of the Dagomba people, mostly spoken in the Northern Region of Ghana.'),
  ('hausa', 'Hausa', 'Widely spoken across the Savannah Region of Ghana and West Africa.')
ON CONFLICT (code) DO NOTHING;

-- Seed a full path for Twi so the app runs end-to-end:
-- language -> skill_node -> lesson -> vocabulary -> quiz
DO $$
DECLARE
  v_language_id UUID;
  v_skill_id UUID;
  v_lesson_id UUID;
  v_quiz_id UUID;
  v_question_id UUID;
BEGIN
  SELECT id INTO v_language_id FROM languages WHERE code = 'twi';

  INSERT INTO skill_nodes (language_id, title, description, order_index)
  VALUES (v_language_id, 'Greetings', 'Basic greetings in Twi', 1)
  RETURNING id INTO v_skill_id;

  INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
  VALUES (v_skill_id, 'Hello and Goodbye', 'Vocabulary', 1, 1)
  RETURNING id INTO v_lesson_id;

  INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
  VALUES
    (v_language_id, v_lesson_id, 'Ɛte sɛn?', 'How are you?', 'eh-teh-sen', 'Greetings', 'Ɛte sɛn, Kofi?'),
    (v_language_id, v_lesson_id, 'Maakye', 'Good morning', 'mah-chey', 'Greetings', 'Maakye, me nua!'),
    (v_language_id, v_lesson_id, 'Medaase', 'Thank you', 'meh-dah-seh', 'Greetings', 'Medaase pii!');

  INSERT INTO quizzes (lesson_id, title)
  VALUES (v_lesson_id, 'Hello and Goodbye Quiz')
  RETURNING id INTO v_quiz_id;

  INSERT INTO quiz_questions (quiz_id, question_text, correct_option, order_index)
  VALUES (v_quiz_id, 'What does "Ɛte sɛn?" mean in Twi?', 'How are you?', 1)
  RETURNING id INTO v_question_id;

  INSERT INTO quiz_options (question_id, option_text) VALUES
    (v_question_id, 'Good morning'),
    (v_question_id, 'How are you?'),
    (v_question_id, 'Thank you'),
    (v_question_id, 'Goodbye');
END $$;
