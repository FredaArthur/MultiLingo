-- Migration V7: Seed full English-to-Ghanaian sentence translations
-- for Twi, Ga, Ewe, Hausa, Dagbani, and Fante.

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

  -- ==================== TWI SENTENCES ====================
  IF v_twi_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_twi_id, 'Conversational Sentences', 'Useful everyday sentences in Twi', 4)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Daily Conversations', 'Conversation', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_twi_id, v_lesson_id, 'Maakye me damfo', 'Good morning my friend', 'mah-chey meh dahm-foh', 'Sentences', 'Maakye me damfo, wo ho te sɛn?'),
      (v_twi_id, v_lesson_id, 'Wo ho te sɛn ndɛ?', 'How are you today?', 'woh hoh teh sen n-deh', 'Sentences', 'Wo ho te sɛn ndɛ, Kofi?'),
      (v_twi_id, v_lesson_id, 'Medaase pii', 'Thank you very much', 'meh-dah-seh pee', 'Sentences', 'Medaase pii wɔ mmoa no ho.'),
      (v_twi_id, v_lesson_id, 'Akwaaba kɔ me fie', 'Welcome to my home', 'ah-kwah-bah koh meh fee-eh', 'Sentences', 'Akwaaba kɔ me fie nneɛma.'),
      (v_twi_id, v_lesson_id, 'Wo din de sɛn?', 'What is your name?', 'woh deen deh sen', 'Sentences', 'Mesrɛ wo, wo din de sɛn?'),
      (v_twi_id, v_lesson_id, 'Me din de Kwame', 'My name is Kwame', 'meh deen deh kwah-meh', 'Sentences', 'Me din de Kwame, mema wo akye.'),
      (v_twi_id, v_lesson_id, 'Nsuo no wɔ he?', 'Where is the water?', 'n-soo-oh noh woh heh', 'Sentences', 'Mesrɛ wo, nsuo no wɔ he?'),
      (v_twi_id, v_lesson_id, 'Me dɔ Ghana', 'I love Ghana', 'meh doh gah-nah', 'Sentences', 'Me dɔ Ghana asaase no.'),
      (v_twi_id, v_lesson_id, 'Worekɔ he?', 'Where are you going?', 'woh-reh-koh heh', 'Sentences', 'Me damfo, worekɔ he?'),
      (v_twi_id, v_lesson_id, 'Yei gye sɛn?', 'How much is this?', 'yay jyeh sen', 'Sentences', 'Mesrɛ wo, yei gye sɛn?'),
      (v_twi_id, v_lesson_id, 'Yɛbehia kyena', 'See you tomorrow', 'yeh-be-hee-ah cheh-nah', 'Sentences', 'Nante yie, yɛbehia kyena.');
  END IF;

  -- ==================== GA SENTENCES ====================
  IF v_ga_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_ga_id, 'Conversational Sentences', 'Useful everyday sentences in Ga', 3)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Daily Conversations', 'Conversation', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_ga_id, v_lesson_id, 'Ojekoo mi naanyo', 'Good morning my friend', 'oh-jeh-koo mee nah-ahn-yoh', 'Sentences', 'Ojekoo mi naanyo!'),
      (v_ga_id, v_lesson_id, 'Te ofeɔ tɛŋŋ ŋmɛnɛ?', 'How are you today?', 'teh-oh-feh-oh ten-ng n-meh-neh', 'Sentences', 'Te ofeɔ tɛŋŋ ŋmɛnɛ?'),
      (v_ga_id, v_lesson_id, 'Oyiwaladɔnn waa', 'Thank you very much', 'oh-yee-wah-lah-donn wah', 'Sentences', 'Oyiwaladɔnn waa.'),
      (v_ga_id, v_lesson_id, 'Mi gbɛi ji Kofi', 'My name is Kofi', 'mee gbeh-ee jee koh-fee', 'Sentences', 'Mi gbɛi ji Kofi.'),
      (v_ga_id, v_lesson_id, 'Mi sumoɔ Ghana', 'I love Ghana', 'mee soo-moh gah-nah', 'Sentences', 'Mi sumoɔ Ghana waa.');
  END IF;

  -- ==================== EWE SENTENCES ====================
  IF v_ewe_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_ewe_id, 'Conversational Sentences', 'Useful everyday sentences in Ewe', 3)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Daily Conversations', 'Conversation', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_ewe_id, v_lesson_id, 'Ndi nye xɔlɔ̃', 'Good morning my friend', 'n-dee n-yeh khoh-loh', 'Sentences', 'Ndi nye xɔlɔ̃!'),
      (v_ewe_id, v_lesson_id, 'Efoa egbe?', 'How are you today?', 'eh-foh-ah eh-gbeh', 'Sentences', 'Efoa egbe?'),
      (v_ewe_id, v_lesson_id, 'Akpe na wo ŋutɔ', 'Thank you very much', 'ahk-peh nah woh n-goo-toh', 'Sentences', 'Akpe na wo ŋutɔ.'),
      (v_ewe_id, v_lesson_id, 'Nye ŋkɔe nye Kofi', 'My name is Kofi', 'n-yeh n-koh-eh n-yeh koh-fee', 'Sentences', 'Nye ŋkɔe nye Kofi.'),
      (v_ewe_id, v_lesson_id, 'Lɔlɔ̃ le nye me na Ghana', 'I love Ghana', 'loh-lon leh n-yeh meh nah gah-nah', 'Sentences', 'Lɔlɔ̃ le nye me na Ghana.');
  END IF;

  -- ==================== HAUSA SENTENCES ====================
  IF v_hausa_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_hausa_id, 'Conversational Sentences', 'Useful everyday sentences in Hausa', 3)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Daily Conversations', 'Conversation', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_hausa_id, v_lesson_id, 'Ina kwana abokina', 'Good morning my friend', 'ee-nah kwah-nah ah-boh-kee-nah', 'Sentences', 'Ina kwana abokina!'),
      (v_hausa_id, v_lesson_id, 'Yaya kake yau?', 'How are you today?', 'yah-yah kah-keh yow', 'Sentences', 'Yaya kake yau?'),
      (v_hausa_id, v_lesson_id, 'Nagode kwarai', 'Thank you very much', 'nah-goh-deh kwah-rye', 'Sentences', 'Nagode kwarai da gaske.'),
      (v_hausa_id, v_lesson_id, 'Sunana Kofi', 'My name is Kofi', 'soo-nah-nah koh-fee', 'Sentences', 'Sunana Kofi.'),
      (v_hausa_id, v_lesson_id, 'Ina son Ghana', 'I love Ghana', 'ee-nah sohn gah-nah', 'Sentences', 'Ina son Ghana sosai.');
  END IF;

  -- ==================== DAGBANI SENTENCES ====================
  IF v_dag_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_dag_id, 'Conversational Sentences', 'Useful everyday sentences in Dagbani', 3)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Daily Conversations', 'Conversation', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_dag_id, v_lesson_id, 'Dasiba n-zɔ', 'Good morning my friend', 'dah-see-bah n-zoh', 'Sentences', 'Dasiba n-zɔ!'),
      (v_dag_id, v_lesson_id, 'Ya wulana zuŋɔ?', 'How are you today?', 'yah woo-lah-nah zoo-ngo', 'Sentences', 'Ya wulana zuŋɔ?'),
      (v_dag_id, v_lesson_id, 'M paɣya pam', 'Thank you very much', 'm pah-yah pahm', 'Sentences', 'M paɣya pam.'),
      (v_dag_id, v_lesson_id, 'N yuli n-nyɛ Kofi', 'My name is Kofi', 'n yoo-lee n-nyeh koh-fee', 'Sentences', 'N yuli n-nyɛ Kofi.'),
      (v_dag_id, v_lesson_id, 'N bɔri Ghana', 'I love Ghana', 'n boh-ree gah-nah', 'Sentences', 'N bɔri Ghana pam.');
  END IF;

  -- ==================== FANTE SENTENCES ====================
  IF v_fante_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_fante_id, 'Conversational Sentences', 'Useful everyday sentences in Fante', 3)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Daily Conversations', 'Conversation', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_fante_id, v_lesson_id, 'Maakye me nyanko', 'Good morning my friend', 'mah-chey meh n-yahn-koh', 'Sentences', 'Maakye me nyanko!'),
      (v_fante_id, v_lesson_id, 'Wo ho tse dɛn ndɛ?', 'How are you today?', 'woh hoh tseh den n-deh', 'Sentences', 'Wo ho tse dɛn ndɛ?'),
      (v_fante_id, v_lesson_id, 'Medaase paara', 'Thank you very much', 'meh-dah-seh pah-rah', 'Sentences', 'Medaase paara.'),
      (v_fante_id, v_lesson_id, 'Me dzin de Kofi', 'My name is Kofi', 'meh dzeen deh koh-fee', 'Sentences', 'Me dzin de Kofi.'),
      (v_fante_id, v_lesson_id, 'Me dɔ Ghana', 'I love Ghana', 'meh doh gah-nah', 'Sentences', 'Me dɔ Ghana paara.');
  END IF;

END $$;
