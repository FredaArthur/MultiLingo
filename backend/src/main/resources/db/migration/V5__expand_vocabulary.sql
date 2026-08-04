-- Migration V5: Expand vocabulary and lessons for all supported Ghanaian languages
-- (Twi, Ga, Ewe, Dagbani, Hausa, Fante)

-- Ensure all 6 languages exist in the database
INSERT INTO languages (code, name, description) VALUES
  ('fante', 'Fante', 'Dialect of Akan, predominantly spoken in the Central Region of Ghana.')
ON CONFLICT (code) DO NOTHING;

-- Seed additional Skill Nodes, Lessons, and Vocabulary for all languages
DO $$
DECLARE
  v_twi_id UUID;
  v_ga_id UUID;
  v_ewe_id UUID;
  v_dag_id UUID;
  v_hausa_id UUID;
  v_fante_id UUID;

  v_skill_id UUID;
  v_lesson_id UUID;
BEGIN
  SELECT id INTO v_twi_id FROM languages WHERE code = 'twi';
  SELECT id INTO v_ga_id FROM languages WHERE code = 'ga';
  SELECT id INTO v_ewe_id FROM languages WHERE code = 'ewe';
  SELECT id INTO v_dag_id FROM languages WHERE code = 'dagbani';
  SELECT id INTO v_hausa_id FROM languages WHERE code = 'hausa';
  SELECT id INTO v_fante_id FROM languages WHERE code = 'fante';

  -- ==================== TWI VOCABULARY ====================
  IF v_twi_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_twi_id, 'Essentials', 'Everyday Twi words and phrases', 2)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Common Expressions', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_twi_id, v_lesson_id, 'Akwaaba', 'Welcome', 'ah-kwah-bah', 'Essentials', 'Akwaaba ba Ghana!'),
      (v_twi_id, v_lesson_id, 'Nsuo', 'Water', 'n-soo-oh', 'Essentials', 'Mema me nsuo, mesrɛ wo.'),
      (v_twi_id, v_lesson_id, 'Aduane', 'Food', 'ah-dwah-neh', 'Essentials', 'Aduane no yɛ dɛ pii.'),
      (v_twi_id, v_lesson_id, 'Aane', 'Yes', 'ah-neh', 'Essentials', 'Aane, me pɛ.'),
      (v_twi_id, v_lesson_id, 'Daabi', 'No', 'dah-bee', 'Essentials', 'Daabi, medaase.'),
      (v_twi_id, v_lesson_id, 'Nante yie', 'Goodbye', 'nahn-teh yee-eh', 'Essentials', 'Nante yie, me nua.');
  END IF;

  -- ==================== GA VOCABULARY ====================
  IF v_ga_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_ga_id, 'Ga Basics', 'Essential greetings and phrases in Ga', 1)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Greetings & Courtesy', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_ga_id, v_lesson_id, 'Mingawuu', 'Hello', 'min-gah-woo', 'Greetings', 'Mingawuu, te ofeɔ tɛŋŋ?'),
      (v_ga_id, v_lesson_id, 'Te ofeɔ tɛŋŋ?', 'How are you?', 'teh-oh-feh-oh ten-ng', 'Greetings', 'Te ofeɔ tɛŋŋ, Oyiwaladɔnn.'),
      (v_ga_id, v_lesson_id, 'Oyiwaladɔnn', 'Thank you', 'oh-yee-wah-lah-donn', 'Greetings', 'Oyiwaladɔnn waa.'),
      (v_ga_id, v_lesson_id, 'Ojekoo', 'Good morning', 'oh-jeh-koo', 'Greetings', 'Ojekoo, ata!'),
      (v_ga_id, v_lesson_id, 'Nu', 'Water', 'noo', 'Essentials', 'Ha mi nu.'),
      (v_ga_id, v_lesson_id, 'Niyenii', 'Food', 'nee-yeh-nee', 'Essentials', 'Niyenii nɛɛ ŋɔɔ.');
  END IF;

  -- ==================== EWE VOCABULARY ====================
  IF v_ewe_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_ewe_id, 'Ewe Basics', 'Core greetings and phrases in Ewe', 1)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Greetings & Courtesy', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_ewe_id, v_lesson_id, 'Woezor', 'Welcome / Hello', 'way-zor', 'Greetings', 'Woezor va Ghana!'),
      (v_ewe_id, v_lesson_id, 'Efoa?', 'How are you?', 'eh-foh-ah', 'Greetings', 'Efoa? Ee, mefo.'),
      (v_ewe_id, v_lesson_id, 'Akpe', 'Thank you', 'ahk-peh', 'Greetings', 'Akpe na wo.'),
      (v_ewe_id, v_lesson_id, 'Ndi', 'Good morning', 'n-dee', 'Greetings', 'Ndi, nnovye!'),
      (v_ewe_id, v_lesson_id, 'Tsi', 'Water', 'tsee', 'Essentials', 'Na tsi m.'),
      (v_ewe_id, v_lesson_id, 'Nuququ', 'Food', 'noo-kwoo-kwoo', 'Essentials', 'Nuququ sia vivi.');
  END IF;

  -- ==================== HAUSA VOCABULARY ====================
  IF v_hausa_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_hausa_id, 'Hausa Basics', 'Everyday Hausa expressions', 1)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Greetings & Civility', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_hausa_id, v_lesson_id, 'Sannu', 'Hello', 'sahn-noo', 'Greetings', 'Sannu de zuwa!'),
      (v_hausa_id, v_lesson_id, 'Yaya kake?', 'How are you?', 'yah-yah kah-keh', 'Greetings', 'Sannu, yaya kake?'),
      (v_hausa_id, v_lesson_id, 'Nagode', 'Thank you', 'nah-goh-deh', 'Greetings', 'Nagode kwarai.'),
      (v_hausa_id, v_lesson_id, 'Barka da zuwa', 'Welcome', 'bahr-kah dah zoo-wah', 'Greetings', 'Barka da zuwa gida.'),
      (v_hausa_id, v_lesson_id, 'Ruwa', 'Water', 'roo-wah', 'Essentials', 'Ba ni ruwa.'),
      (v_hausa_id, v_lesson_id, 'Abinci', 'Food', 'ah-been-chee', 'Essentials', 'Abinci ya yi dadi.');
  END IF;

  -- ==================== DAGBANI VOCABULARY ====================
  IF v_dag_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_dag_id, 'Dagbani Basics', 'Essential Dagbani words', 1)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Greetings & Manners', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_dag_id, v_lesson_id, 'Deshi', 'Hello / Welcome', 'deh-shee', 'Greetings', 'Deshi ti zɔŋo!'),
      (v_dag_id, v_lesson_id, 'Ya wulana?', 'How are you?', 'yah woo-lah-nah', 'Greetings', 'Ya wulana? Alaamshi.'),
      (v_dag_id, v_lesson_id, 'M paɣya', 'Thank you', 'm pah-yah', 'Greetings', 'M paɣya pam.'),
      (v_dag_id, v_lesson_id, 'Dasiba', 'Good morning', 'dah-see-bah', 'Greetings', 'Dasiba, n-yaaba!'),
      (v_dag_id, v_lesson_id, 'Kom', 'Water', 'kohm', 'Essentials', 'Tee ma kom.'),
      (v_dag_id, v_lesson_id, 'Bindirigu', 'Food', 'been-dee-ree-goo', 'Essentials', 'Bindirigu maa viɛla.');
  END IF;

  -- ==================== FANTE VOCABULARY ====================
  IF v_fante_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_fante_id, 'Fante Basics', 'Essential greetings in Fante', 1)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Greetings', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_fante_id, v_lesson_id, 'Akwaaba', 'Welcome', 'ah-kwah-bah', 'Greetings', 'Akwaaba Fante hen!'),
      (v_fante_id, v_lesson_id, 'Wo ho tse dɛn?', 'How are you?', 'woh hoh tseh den', 'Greetings', 'Wo ho tse dɛn, me nyanko?'),
      (v_fante_id, v_lesson_id, 'Medaase', 'Thank you', 'meh-dah-seh', 'Greetings', 'Medaase paara.'),
      (v_fante_id, v_lesson_id, 'Maakye', 'Good morning', 'mah-chey', 'Greetings', 'Maakye, Egya!'),
      (v_fante_id, v_lesson_id, 'Nsu', 'Water', 'n-soo', 'Essentials', 'Ma me nsu.'),
      (v_fante_id, v_lesson_id, 'Edziban', 'Food', 'eh-dzee-bahn', 'Essentials', 'Edziban no yɛ dɛ.');
  END IF;

END $$;
