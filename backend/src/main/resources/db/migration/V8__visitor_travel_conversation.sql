-- Migration V8: Seed Visitor Travel & Restaurant Journey (Airport to Restaurant Reservation)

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

  -- ==================== TWI VISITOR JOURNEY ====================
  IF v_twi_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_twi_id, 'Visitor Travel Journey', 'Airport arrival, taxi ride, and restaurant reservation', 5)
    RETURNING id INTO v_skill_id;

    -- Lesson 1: Airport to Taxi
    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Airport Directions & Taxi', 'Conversation', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_twi_id, v_lesson_id, 'Mesrɛ wo, hene na metumi anya taksi?', 'Please, where can I get a taxi?', 'meh-sreh woh heh-neh nah meh-too-mee ah-nyah tahk-see', 'Travel', 'Mesrɛ wo, hene na metumi anya taksi kɔ aduanebea no?'),
      (v_twi_id, v_lesson_id, 'Fa me kɔ Ghanaian aduanebea no', 'Take me to the Ghanaian restaurant', 'fah meh koh gah-nah-ee-ahn ah-dwah-neh-bee-ah noh', 'Travel', 'Mesrɛ wo, fa me kɔ Ghanaian aduanebea pa no wɔ Osu.');

    -- Lesson 2: Restaurant Reservation & Dining
    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Restaurant Reservation & Ordering', 'Story', 1, 2)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_twi_id, v_lesson_id, 'Mpe pɛ nkonnwa mmienu ma yɛn', 'I would like a table for two', 'm-peh peh n-kohn-wah m-mee-eh-noo mah yen', 'Restaurant', 'Mema wo maha! Mpe pɛ nkonnwa mmienu ma yɛn.'),
      (v_twi_id, v_lesson_id, 'Fa nsuo kyenkyen ne fufu ma yɛn', 'Bring us cold water and fufu', 'fah n-soo-oh kyen-kyen neh foo-foo mah yen', 'Restaurant', 'Mesrɛ wo, fa nsuo kyenkyen ne fufu ne nkwan ma yɛn.'),
      (v_twi_id, v_lesson_id, 'Aduane no yɛ dɛ pii, sika no yɛ sɛn?', 'The food is very delicious, how much is the bill?', 'ah-dwah-neh noh yeh deh pee see-kah noh yeh sen', 'Restaurant', 'Medaase pii, aduane no yɛ dɛ pii!');
  END IF;

  -- ==================== GA VISITOR JOURNEY ====================
  IF v_ga_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_ga_id, 'Visitor Travel Journey', 'Airport arrival, directions, and restaurant reservation in Ga', 4)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Airport & Restaurant Reservation', 'Story', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_ga_id, v_lesson_id, 'Ofaiaine, nɛɛ ma na taksi yɔɔ?', 'Please, where can I get a taxi?', 'oh-fahy-ah-ee-neh neh mah nah tahk-see yoh-oh', 'Travel', 'Ofaiaine, nɛɛ ma na taksi kɛya niyenii he lɛ?'),
      (v_ga_id, v_lesson_id, 'Miba ni maŋɔ sea gbɔmɛi enyo', 'I came to book a table for two', 'mee-bah nee mah-ngo seh-ah gboh-meh-ee eh-nyoh', 'Restaurant', 'Miba ni maŋɔ sea gbɔmɛi enyo ma wɔ.');
  END IF;

  -- ==================== EWE VISITOR JOURNEY ====================
  IF v_ewe_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_ewe_id, 'Visitor Travel Journey', 'Airport arrival and restaurant booking in Ewe', 4)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Airport & Restaurant Reservation', 'Story', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_ewe_id, v_lesson_id, 'Mede kuku, afika ma kpɔ taksi le?', 'Please, where can I find a taxi?', 'meh-deh koo-koo ah-fee-kah mah kpoh tahk-see leh', 'Travel', 'Mede kuku, afika ma kpɔ taksi le?'),
      (v_ewe_id, v_lesson_id, 'Mede kuku, meɖi kplɔ na amewo eve', 'Please, I reserve a table for two', 'meh-deh koo-koo meh-dee kploh nah ah-meh-woh eh-veh', 'Restaurant', 'Mede kuku, meɖi kplɔ na amewo eve.');
  END IF;

  -- ==================== HAUSA VISITOR JOURNEY ====================
  IF v_hausa_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_hausa_id, 'Visitor Travel Journey', 'Airport arrival and restaurant reservation in Hausa', 4)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Airport & Restaurant Reservation', 'Story', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_hausa_id, v_lesson_id, 'Don Allah ina zan samu me taksi?', 'Please, where can I get a taxi?', 'don ah-lah ee-nah zahn sah-moo meh tahk-see', 'Travel', 'Don Allah ina zan samu me taksi zuwa gidan abinci?'),
      (v_hausa_id, v_lesson_id, 'Ina son in ajiye tebur na mutum biyu', 'I would like to reserve a table for two', 'ee-nah sohn een ah-jee-yeh teh-boor nah moo-toom bee-yoo', 'Restaurant', 'Ina son in ajiye tebur na mutum biyu.');
  END IF;

  -- ==================== DAGBANI VISITOR JOURNEY ====================
  IF v_dag_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_dag_id, 'Visitor Travel Journey', 'Airport arrival and restaurant reservation in Dagbani', 4)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Airport & Restaurant Reservation', 'Story', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_dag_id, v_lesson_id, 'Pahimi, ya ka n-yen nya taksi?', 'Please, where can I get a taxi?', 'pah-hee-mee yah kah n-yen nyah tahk-see', 'Travel', 'Pahimi, ya ka n-yen nya taksi kɔn bindirigu duu?'),
      (v_dag_id, v_lesson_id, 'N bɔri ni n-gbisa garike niriba ayi', 'I want to reserve a table for two', 'n boh-ree nee n-gbee-sah gah-ree-keh nee-ree-bah ah-yee', 'Restaurant', 'N bɔri ni n-gbisa garike niriba ayi.');
  END IF;

  -- ==================== FANTE VISITOR JOURNEY ====================
  IF v_fante_id IS NOT NULL THEN
    INSERT INTO skill_nodes (language_id, title, description, order_index)
    VALUES (v_fante_id, 'Visitor Travel Journey', 'Airport arrival and restaurant reservation in Fante', 4)
    RETURNING id INTO v_skill_id;

    INSERT INTO lessons (skill_node_id, title, lesson_type, difficulty, order_index)
    VALUES (v_skill_id, 'Airport & Restaurant Reservation', 'Story', 1, 1)
    RETURNING id INTO v_lesson_id;

    INSERT INTO vocabulary (language_id, lesson_id, word, translation_en, phonetic, category, example_sentence)
    VALUES
      (v_fante_id, v_lesson_id, 'Mesrɛ wo, hene na metumi nya taksi?', 'Please, where can I get a taxi?', 'meh-sreh woh heh-neh nah meh-too-mee nyah tahk-see', 'Travel', 'Mesrɛ wo, hene na metumi nya taksi kɔ edzibanbea no?'),
      (v_fante_id, v_lesson_id, 'Mpe pɛ egua abien ma hen', 'I want a table for two for us', 'm-peh peh eh-gwah ah-bee-en mah hen', 'Restaurant', 'Mesrɛ wo, mpe pɛ egua abien ma hen.');
  END IF;

END $$;
