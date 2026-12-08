/**
 * Centralized Constants and Encodings for CDC Standardized Scales:
 * LEST, TDSC, Denver II, M-CHAT-R, VSMS, TABC.
 */

// Score encoding mapping corresponding to database schema / quest_submodslno
// 0: Unassessed (Bar), 1: Achieved (P), 2: Delayed (F), 3: Refused (R)
export const SCORE_TEXT_TO_NUMERIC = {
  'P': 1, // Achieved (Pass)
  'F': 2, // Delayed (Fail)
  'R': 3  // Refused
};

export const SCORE_NUMERIC_TO_TEXT = {
  1: 'P', // Achieved (Pass)
  2: 'F', // Delayed (Fail)
  3: 'R'  // Refused
};

export const SCORE_DESCRIPTIONS = {
  'P': { label: 'Passed / Normal / Achieved', numeric: 1, color: '#16A34A', chipColor: 'success' },
  'F': { label: 'Delayed / Failed', numeric: 2, color: '#DC2626', chipColor: 'danger' },
  'R': { label: 'Refused / Not Tested', numeric: 3, color: '#D97706', chipColor: 'warning' }
};

// Standard multi-visit timeline colors for longitudinal milestone graphs
export const VISIT_COLORS = [
  '#2563EB', // Blue
  '#7C3AED', // Violet
  '#059669', // Emerald
  '#D97706', // Amber
  '#E11D48', // Rose
  '#0891B2', // Cyan
  '#4F46E5', // Indigo
  '#9333EA'  // Purple
];

/**
 * Returns numeric score from text representation ('P', 'F', 'R').
 * @param {string} textScore
 * @returns {number} 0, 1, 2, or 3
 */
export const getNumericScore = (textScore) => {
  return SCORE_TEXT_TO_NUMERIC[textScore] || 0;
};

/**
 * Returns text score ('P', 'F', 'R') from numeric database representation.
 * @param {number} numericScore
 * @returns {string} 'P', 'F', 'R', or ''
 */
export const getTextScore = (numericScore) => {
  return SCORE_NUMERIC_TO_TEXT[numericScore] || '';
};

/**
 * Checks if a milestone strictly falls within the entered child's age in months.
 * For example, if the entered age is 12 months, only milestones applicable within
 * the first 12 months (Items 1 to 12) are preselected as Normal, leaving milestones
 * up to 36 months unchanged.
 *
 * @param {object} item Milestone item with start and end
 * @param {number|string} ageMonths Entered age in months
 * @returns {boolean}
 */
export const isMilestoneApplicableForAge = (item, ageMonths) => {
  const ageNum = Number(ageMonths);
  if (!ageNum || isNaN(ageNum) || ageNum <= 0) return false;
  const end = Number(item.end);
  if (isNaN(end)) return false;
  if (end <= ageNum) return true;
  // Fractional age boundary (e.g. Item 1: 0-1.8m for age 1 month; Item 26: 26-27.8m for age 27 months)
  if (Number(item.start) <= ageNum && Math.floor(end) <= ageNum) return true;
  return false;
};

// Exact 27 Items from the Trivandrum Developmental Screening Chart (TDSC, 0 - 36 Months)
// matching the official CDC Trivandrum paper chart design and exact measured milestone widths
export const TDSC_27_GRAPH_ITEMS = [
  { id: 1, name: '1. Social smile', start: 0, end: 2 },
  { id: 2, name: '2. Eyes follow pen/pencil', start: 1, end: 3 },
  { id: 3, name: '3. Hold head steady', start: 1, end: 4 },
  { id: 4, name: '4. Rolls from back to stomach', start: 3, end: 5 },
  { id: 5, name: '5. Turns head to sound of bell/rattle', start: 3, end: 6 },
  { id: 6, name: '6. Transfers objects hand to hand', start: 4, end: 7 },
  { id: 7, name: '7. Raises self to sitting position', start: 6, end: 11 },
  { id: 8, name: '8. Standing up by furniture', start: 6, end: 11 },
  { id: 9, name: '9. Fine prehension pellet', start: 7, end: 11 },
  { id: 10, name: '10. Pat a cake', start: 7, end: 13 },
  { id: 11, name: '11. Walks with help', start: 8, end: 13 },
  { id: 12, name: '12. Throws ball', start: 10, end: 17 },
  { id: 13, name: '13. Walk alone', start: 10, end: 17 },
  { id: 14, name: '14. Says two words', start: 11, end: 19 },
  { id: 15, name: '15. Walks backwards', start: 11, end: 20 },
  { id: 16, name: '16. Walks upstairs with help', start: 12, end: 25 },
  { id: 17, name: '17. Points to parts of doll (3 parts)', start: 15, end: 25 },
  { id: 18, name: '18. Removes garments', start: 21, end: 25 },
  { id: 19, name: '19. Uses words for personal needs', start: 24, end: 27 },
  { id: 20, name: '20. Jumps in place', start: 26, end: 29 },
  { id: 21, name: '21. Differentiates big & small', start: 27, end: 30 },
  { id: 22, name: '22. Points to 7 common objects', start: 26, end: 31 },
  { id: 23, name: '23. Brush teeth with help', start: 23, end: 32 },
  { id: 24, name: '24. Tells gender when asked', start: 30, end: 33 },
  { id: 25, name: '25. Answers at least half understandable to others', start: 23, end: 35 },
  { id: 26, name: "26. On instruction places objects 'in', 'on' & 'under'", start: 33, end: 36 },
  { id: 27, name: '27. Asks simple questions', start: 30, end: 36 }
];

// Exact 24 Items from the Trivandrum Developmental Screening Chart (TDSC, 3 - 6 Years / 36 - 72 Months)
// matching the official CDC Trivandrum chart design with individual widths and alternating styles
export const TDSC_3_6_GRAPH_ITEMS = [
  { id: 1, name: '1. Broad jump (Both legs)', start: 36, end: 38 },
  { id: 2, name: '2. Copy circle', start: 36, end: 39 },
  { id: 3, name: '3. Balance one foot one second', start: 36, end: 40 },
  { id: 4, name: '4. Answers 2 questions (Eg: Hungry, Cold)', start: 36, end: 43 },
  { id: 5, name: '5. Names one colour', start: 36, end: 45 },
  { id: 6, name: '6. Tells use of 2 objects (Eg: pencil, chair)', start: 36, end: 45 },
  { id: 7, name: "7. Concept of one (Pick '1' from a group)", start: 36, end: 46 },
  { id: 8, name: '8. Plays near and talk with peers', start: 45, end: 50 },
  { id: 9, name: '9. Hops continuously 3 steps', start: 45, end: 52 },
  { id: 10, name: '10. Draw person with 3 parts', start: 47, end: 55 },
  { id: 11, name: '11. Writes 3 alphabets (Eg: A, F, E)', start: 48, end: 57 },
  { id: 12, name: '12. Tells function of 3 body parts', start: 49, end: 57 },
  { id: 13, name: '13. Paints/shades blank circle', start: 50, end: 58 },
  { id: 14, name: '14. Define/explain 10 words', start: 51, end: 60 },
  { id: 15, name: '15. Heel to toe walk 4 consecutive steps', start: 48, end: 60 },
  { id: 16, name: '16. Answers why questions', start: 51, end: 60 },
  { id: 17, name: '17. Folds paper diagonally twice', start: 51, end: 67 },
  { id: 18, name: '18. ▲ ■ ● Copy 3 shapes', start: 53, end: 64 },
  { id: 19, name: '19. Points to middle', start: 52, end: 65 },
  { id: 20, name: '20. Picks 5 objects from the group', start: 55, end: 66 },
  { id: 21, name: '21. Button/Unbutton', start: 56, end: 68 },
  { id: 22, name: '22. Names days of a week in order', start: 57, end: 70 },
  { id: 23, name: '23. Uses 5-6 word sentences', start: 60, end: 72 },
  { id: 24, name: '24. Write own name', start: 61, end: 72 }
];

// Master 33 LEST Milestones (0 - 36 Months) matching exact Trivandrum CDC scale paper graph design
export const LEST_ITEMS_MASTER = [
  { id: 1, name: '1 Responds to bell/rattle/clap', start: 0, end: 1.8 },
  { id: 2, name: '2 Responds by smiling', start: 1, end: 2 },
  { id: 3, name: '3 Vocalizes with 2 or more syllables', start: 2, end: 3 },
  { id: 4, name: '4 Looks/turns head to speakers voice or sounds of toys', start: 3, end: 5 },
  { id: 5, name: '5 Responds to own name', start: 4, end: 5 },
  { id: 6, name: '6 Recognizes words like daddy, mamma, tata etc', start: 5, end: 6 },
  { id: 7, name: '7 Listens when spoken to', start: 6, end: 9 },
  { id: 8, name: '8 Dada, mamma non specific', start: 6, end: 9 },
  { id: 9, name: '9 Listens adult speech sounds/intonation patterns or like games', start: 6, end: 12 },
  { id: 10, name: '10 Responds to request', start: 9, end: 12 },
  { id: 11, name: '11 Uses one word', start: 9, end: 12 },
  { id: 12, name: '12 Responds to music by bodily movements', start: 10, end: 12 },
  { id: 13, name: '13 Sustain interest for 2 minutes in one picture', start: 12, end: 14 },
  { id: 14, name: '14 Points to objects, toys when asked', start: 10, end: 15 },
  { id: 15, name: '15 Uses voice to pointing', start: 12, end: 16 },
  { id: 16, name: '16 Recognizes parts of body', start: 14, end: 16 },
  { id: 17, name: '17 Follows simple commands', start: 16, end: 20 },
  { id: 18, name: '18 Understands distinction between personal pronouns', start: 18, end: 21 },
  { id: 19, name: '19 Speaking vocabulary of 10-20 words', start: 18, end: 21 },
  { id: 20, name: '20 Identifies all objects and pictures', start: 19, end: 22 },
  { id: 21, name: '21 Pretends with dolls or his/herself', start: 18, end: 24 },
  { id: 22, name: '22 Shows interest in sounds of TV', start: 20, end: 24 },
  { id: 23, name: '23 Combines words', start: 21, end: 25 },
  { id: 24, name: '24 Identifies names of family members', start: 24, end: 27 },
  { id: 25, name: '25 Asks for personal needs', start: 25, end: 27 },
  { id: 26, name: '26 Concept of one', start: 26, end: 28 },
  { id: 27, name: '27 Names four pictures', start: 24, end: 29 },
  { id: 28, name: '28 Listen to story and rhymes', start: 27, end: 30 },
  { id: 29, name: '29 Gives own name when asked', start: 30, end: 33 },
  { id: 30, name: '30 Understands common adjectives', start: 30, end: 33 },
  { id: 31, name: '31 Tells gender when asked', start: 30, end: 33 },
  { id: 32, name: '32 Uses three word sentences', start: 30, end: 36 },
  { id: 33, name: '33 Know some spatial concepts', start: 30, end: 36 }
];
export const LEST_0_3_GRAPH_ITEMS = LEST_ITEMS_MASTER;

// Exact 31 Items from the Language Evaluation Scale Trivandrum (LEST, 3 - 6 Years / 36 - 72 Months)
// matching the official Child Development Centre (CDC) Trivandrum paper chart design and exact measured milestone widths
export const LEST_3_6_GRAPH_ITEMS = [
  { id: 1, name: '1. Hears when called from another room', start: 36, end: 42 },
  { id: 2, name: '2. Responds to commands involving 2 actions', start: 36, end: 42 },
  { id: 3, name: '3. Understands 2 or more prepositions', start: 36, end: 42 },
  { id: 4, name: "4. Uses can't, don't, plurals", start: 36, end: 42 },
  { id: 5, name: "5. Uses 'and' in sentences", start: 36, end: 42 },
  { id: 6, name: '6. Hears TV at the same loudness level as other family members', start: 36, end: 48 },
  { id: 7, name: '7. Listens happily to a story for at least 5 minutes', start: 36, end: 48 },
  { id: 8, name: '8. Recognizes 3 or more colours', start: 36, end: 48 },
  { id: 9, name: '9. Says function of 3 objects', start: 36, end: 48 },
  { id: 10, name: '10. Uses words consist of any 8 out of p, m, n, w, h, b, k, g, t, d, ng, f sounds', start: 36, end: 48 },
  { id: 11, name: '11. Comprehends simple present and future tense', start: 41, end: 48 },
  { id: 12, name: "12. Uses 'what', 'who', & 'why' questions", start: 42, end: 48 },
  { id: 13, name: '13. Responds to commands involving 3 actions', start: 42, end: 54 },
  { id: 14, name: '14. Hears and answers questions properly', start: 46, end: 54 },
  { id: 15, name: '15. Hears most of what is said at home or school', start: 47, end: 60 },
  { id: 16, name: '16. Has time concept', start: 48, end: 60 },
  { id: 17, name: '17. Tells long story sticking to the topic', start: 47, end: 60 },
  { id: 18, name: '18. Reads 75% of alphabets', start: 48, end: 60 },
  { id: 19, name: '19. Uses grammatically correct sentences', start: 48, end: 60 },
  { id: 20, name: '20. Speech is usually intelligible to others', start: 50, end: 60 },
  { id: 21, name: '21. Comprehends spatial concept', start: 52, end: 60 },
  { id: 22, name: '22. Combines 5-6 words in sentences', start: 53, end: 60 },
  { id: 23, name: '23. Counts 6 or more objects', start: 51, end: 60 },
  { id: 24, name: '24. Names days of week in order', start: 53, end: 71 },
  { id: 25, name: '25. Engages in conversation', start: 58, end: 71 },
  { id: 26, name: '26. Follows instructions given to a group', start: 59, end: 71 },
  { id: 27, name: '27. Understands left & right', start: 59, end: 71 },
  { id: 28, name: '28. Says 2 opposites', start: 60, end: 71 },
  { id: 29, name: '29. Uses past & future tense', start: 60, end: 71 },
  { id: 30, name: "30. Uses 'how' questions", start: 60, end: 71 },
  { id: 31, name: '31. Writes at least 6 letters', start: 60, end: 71 }
];



