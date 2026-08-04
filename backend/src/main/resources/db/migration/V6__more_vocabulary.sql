-- Migration V6: Expand comprehensive vocabulary (Numbers, Family, Common Expressions)
-- across Twi, Ga, Ewe, Hausa, Dagbani, and Fante.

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

  -- ==================== TWI EXPANSION ====================
  IF v_twi_id IS NOT NULL THEN
    -- Numbers & Family Skill Node
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_twi_id, 'Numbers & Family', 'Learn counting and family terms in Twi', 3)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Numbers 1-5', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_twi_id, v_lesson_id, 'Baako', 'One', 'bah-koh', 'Numbers', 'Nsuo baako, mesrɛ wo.'),
      (v_twi_id, v_lesson_id, 'Mmienu', 'Two', 'm-mee-eh-noo', 'Numbers', 'Nnipa mmienu nam ha.'),
      (v_twi_id, v_lesson_id, 'Mmiensa', 'Three', 'm-mee-en-sah', 'Numbers', 'Mema wo nkosua mmiensa.'),
      (v_twi_id, v_lesson_id, 'Enan', 'Four', 'eh-nahn', 'Numbers', 'Mfe enan abasa.'),
      (v_twi_id, v_lesson_id, 'Enum', 'Five', 'eh-noom', 'Numbers', 'Nnawɔtwe enum yɛ pii.');

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Family & Relationships', 'Vocabulary', 1, 2)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_twi_id, v_lesson_id, 'Ena', 'Mother', 'eh-nah', 'Family', 'Me ena yɛ maame pa.'),
      (v_twi_id, v_lesson_id, 'Agya', 'Father', 'ah-jah', 'Family', 'Me agya wɔ fie.'),
      (v_twi_id, v_lesson_id, 'Onua', 'Sibling', 'oh-noo-ah', 'Family', 'Me nua barima yɛ kɔkɔɔ.'),
      (v_twi_id, v_lesson_id, 'Adamfo', 'Friend', 'ah-dahm-foh', 'Family', 'Me damfo yɛ odo pa.'),
      (v_twi_id, v_lesson_id, 'Abusua', 'Family', 'ah-boo-soo-ah', 'Family', 'Abusua no hyia pii.');
  END IF;

  -- ==================== GA EXPANSION ====================
  IF v_ga_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_ga_id, 'Numbers & Family', 'Counting and family relationships in Ga', 2)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Ga Numbers', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_ga_id, v_lesson_id, 'Ekome', 'One', 'eh-koh-meh', 'Numbers', 'Nu ekome.'),
      (v_ga_id, v_lesson_id, 'Enyo', 'Two', 'eh-nyoh', 'Numbers', 'Gbɔmɛi enyo.'),
      (v_ga_id, v_lesson_id, 'Etɛ', 'Three', 'eh-teh', 'Numbers', 'Wolo etɛ.'),
      (v_ga_id, v_lesson_id, 'Ejwɛ', 'Four', 'eh-jweh', 'Numbers', 'Shia ejwɛ.'),
      (v_ga_id, v_lesson_id, 'Enumɔ', 'Five', 'eh-noo-mo', 'Numbers', 'Enumɔ kɛ ekome.');
  END IF;

  -- ==================== EWE EXPANSION ====================
  IF v_ewe_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_ewe_id, 'Numbers & Family', 'Ewe numbers and family phrases', 2)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Ewe Numbers', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_ewe_id, v_lesson_id, 'Deka', 'One', 'deh-kah', 'Numbers', 'Tsi deka.'),
      (v_ewe_id, v_lesson_id, 'Eve', 'Two', 'eh-veh', 'Numbers', 'Amewo eve.'),
      (v_ewe_id, v_lesson_id, 'Etɔ̃', 'Three', 'eh-ton', 'Numbers', 'Etɔ̃ nye kple wo.'),
      (v_ewe_id, v_lesson_id, 'Ene', 'Four', 'eh-neh', 'Numbers', 'Ene faa.'),
      (v_ewe_id, v_lesson_id, 'Atɔ̃', 'Five', 'ah-ton', 'Numbers', 'Atɔ̃ meye.');
  END IF;

  -- ==================== HAUSA EXPANSION ====================
  IF v_hausa_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_hausa_id, 'Numbers & Family', 'Hausa counting and family vocabulary', 2)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Hausa Numbers', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_hausa_id, v_lesson_id, 'Daya', 'One', 'dah-yah', 'Numbers', 'Ruwa daya.'),
      (v_hausa_id, v_lesson_id, 'Biyu', 'Two', 'bee-yoo', 'Numbers', 'Mutane biyu.'),
      (v_hausa_id, v_lesson_id, 'Uku', 'Three', 'oo-koo', 'Numbers', 'Litattafai uku.'),
      (v_hausa_id, v_lesson_id, 'Hudu', 'Four', 'hoo-doo', 'Numbers', 'Hudu ke nan.'),
      (v_hausa_id, v_lesson_id, 'Biyar', 'Five', 'bee-yahr', 'Numbers', 'Biyar ne.');
  END IF;

  -- ==================== DAGBANI EXPANSION ====================
  IF v_dag_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_dag_id, 'Numbers & Family', 'Dagbani counting and family terms', 2)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Dagbani Numbers', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_dag_id, v_lesson_id, 'Yini', 'One', 'yee-nee', 'Numbers', 'Kom yini.'),
      (v_dag_id, v_lesson_id, 'Ayi', 'Two', 'ah-yee', 'Numbers', 'Niriba ayi.'),
      (v_dag_id, v_lesson_id, 'Ata', 'Three', 'ah-tah', 'Numbers', 'Ata m-paa.'),
      (v_dag_id, v_lesson_id, 'Anahi', 'Four', 'ah-nah-hee', 'Numbers', 'Anahi zaa.'),
      (v_dag_id, v_lesson_id, 'Anu', 'Five', 'ah-noo', 'Numbers', 'Anu biɛla.');
  END IF;

  -- ==================== FANTE EXPANSION ====================
  IF v_fante_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_fante_id, 'Numbers & Family', 'Fante counting and family relationships', 2)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Fante Numbers', 'Vocabulary', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_fante_id, v_lesson_id, 'Kor', 'One', 'kor', 'Numbers', 'Nsu kor.'),
      (v_fante_id, v_lesson_id, 'Abien', 'Two', 'ah-bee-en', 'Numbers', 'Nkyia abien.'),
      (v_fante_id, v_lesson_id, 'Abiasa', 'Three', 'ah-bee-ah-sah', 'Numbers', 'Nkum abiasa.'),
      (v_fante_id, v_lesson_id, 'Ananan', 'Four', 'ah-nah-nahn', 'Numbers', 'Ananan hen.'),
      (v_fante_id, v_lesson_id, 'Anum', 'Five', 'ah-noom', 'Numbers', 'Anum nyinaa.');
  END IF;

END $$;
