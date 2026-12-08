// Official Clinician Denver II Excel Geometric Dataset & Calculations
// Measured across 15.0 cm (150 mm) physical scale reference

// 1. Master Dataset: GROSS MOTOR (32 Milestones)
export const GROSS_MOTOR_EXCEL_DATA = [
  { subSlno: 1, name: 'EQUAL MOVEMENTS', fullHeightMm: 5, fullWidthMm: 3, blueWidthMm: 3, whiteWidthMm: 0, startXAxisMm: 0, fullHeightStr: '5 MM', fullWidthStr: '3 MM', blueWidthStr: '3MM', whiteWidthStr: '0', startXAxisStr: '0' },
  { subSlno: 2, name: 'LIFT HEAD', fullHeightMm: 5, fullWidthMm: 11, blueWidthMm: 3.2, whiteWidthMm: 7, startXAxisMm: 0, fullHeightStr: '5 MM', fullWidthStr: '1.1 CM', blueWidthStr: '3.2MM', whiteWidthStr: '7MM', startXAxisStr: '0' },
  { subSlno: 3, name: 'HEAD UP 45°', fullHeightMm: 3, fullWidthMm: 17, blueWidthMm: 6, whiteWidthMm: 11, startXAxisMm: 0, fullHeightStr: '3 MM', fullWidthStr: '1.7 CM', blueWidthStr: '6MM', whiteWidthStr: '1.1 CM', startXAxisStr: '0' },
  { subSlno: 4, name: 'HEAD UP 90°', fullHeightMm: 3, fullWidthMm: 13, blueWidthMm: 4.5, whiteWidthMm: 8.5, startXAxisMm: 9, fullHeightStr: '3 MM', fullWidthStr: '1.3 CM', blueWidthStr: '4.5 MM', whiteWidthStr: '8.5MM', startXAxisStr: '9 MM' },
  { subSlno: 5, name: 'SIT-HEAD STEADY', fullHeightMm: 3, fullWidthMm: 13, blueWidthMm: 4.5, whiteWidthMm: 8.5, startXAxisMm: 10, fullHeightStr: '3 MM', fullWidthStr: '1.3 CM', blueWidthStr: '4.5 MM', whiteWidthStr: '8.5MM', startXAxisStr: '1 CM' },
  { subSlno: 6, name: 'BEAR WEIGHT ON LEGS', fullHeightMm: 3, fullWidthMm: 17, blueWidthMm: 6, whiteWidthMm: 11, startXAxisMm: 11, fullHeightStr: '3 MM', fullWidthStr: '1.7 CM', blueWidthStr: '6 MM', whiteWidthStr: '1.1 CM', startXAxisStr: '1.1 CM' },
  { subSlno: 7, name: 'CHEST UP-ARM SUPPORT', fullHeightMm: 4, fullWidthMm: 13, blueWidthMm: 4.5, whiteWidthMm: 8.5, startXAxisMm: 17, fullHeightStr: '4 MM', fullWidthStr: '1.3 CM', blueWidthStr: '4.5 MM', whiteWidthStr: '8.5 MM', startXAxisStr: '1.7 CM' },
  { subSlno: 8, name: 'ROLL OVER', fullHeightMm: 3, fullWidthMm: 21, blueWidthMm: 8, whiteWidthMm: 13, startXAxisMm: 14, fullHeightStr: '3 MM', fullWidthStr: '2.1 CM', blueWidthStr: '8 MM', whiteWidthStr: '1.3 CM', startXAxisStr: '1.4 CM' },
  { subSlno: 9, name: 'PULL TO SIT - NO HEAD-LAG', fullHeightMm: 3, fullWidthMm: 21, blueWidthMm: 13, whiteWidthMm: 8, startXAxisMm: 18, fullHeightStr: '3 MM', fullWidthStr: '2.1 CM', blueWidthStr: '1.3 CM', whiteWidthStr: '8 MM', startXAxisStr: '1.8 CM' },
  { subSlno: 10, name: 'SIT-NO SUPPORT', fullHeightMm: 5, fullWidthMm: 8, blueWidthMm: 3, whiteWidthMm: 5, startXAxisMm: 34, fullHeightStr: '5 MM', fullWidthStr: '8 MM', blueWidthStr: '3 MM', whiteWidthStr: '5 MM', startXAxisStr: '3.4 CM' },
  { subSlno: 11, name: 'STAND HOLDING ON', fullHeightMm: 5, fullWidthMm: 9, blueWidthMm: 3, whiteWidthMm: 6, startXAxisMm: 39, fullHeightStr: '5 MM', fullWidthStr: '9 MM', blueWidthStr: '3 MM', whiteWidthStr: '6 MM', startXAxisStr: '3.9 CM' },
  { subSlno: 12, name: 'PULL TO STAND', fullHeightMm: 5, fullWidthMm: 8, blueWidthMm: 3, whiteWidthMm: 5, startXAxisMm: 45, fullHeightStr: '5 MM', fullWidthStr: '8 MM', blueWidthStr: '3 MM', whiteWidthStr: '5 MM', startXAxisStr: '4.5 CM' },
  { subSlno: 13, name: 'GET TO SITTING', fullHeightMm: 5, fullWidthMm: 10, blueWidthMm: 4, whiteWidthMm: 6, startXAxisMm: 44, fullHeightStr: '5 MM', fullWidthStr: '1 CM', blueWidthStr: '4 MM', whiteWidthStr: '6 MM', startXAxisStr: '4.4 CM' },
  { subSlno: 14, name: 'STAND-2 SECS.', fullHeightMm: 3, fullWidthMm: 9, blueWidthMm: 3, whiteWidthMm: 6, startXAxisMm: 52, fullHeightStr: '3 MM', fullWidthStr: '9 MM', blueWidthStr: '3 MM', whiteWidthStr: '6 MM', startXAxisStr: '5.2 CM' },
  { subSlno: 15, name: 'STAND ALONE', fullHeightMm: 3, fullWidthMm: 14, blueWidthMm: 5, whiteWidthMm: 9, startXAxisMm: 56, fullHeightStr: '3 MM', fullWidthStr: '1.4 CM', blueWidthStr: '5 MM', whiteWidthStr: '9 MM', startXAxisStr: '5.6 CM' },
  { subSlno: 16, name: 'STOOP AND RECOVER', fullHeightMm: 3, fullWidthMm: 15, blueWidthMm: 5, whiteWidthMm: 10, startXAxisMm: 58, fullHeightStr: '3 MM', fullWidthStr: '1.5 CM', blueWidthStr: '5 MM', whiteWidthStr: '1 CM', startXAxisStr: '5.8 CM' },
  { subSlno: 17, name: 'WALK WELL', fullHeightMm: 3, fullWidthMm: 16, blueWidthMm: 6, whiteWidthMm: 10, startXAxisMm: 59, fullHeightStr: '3 MM', fullWidthStr: '1.6 CM', blueWidthStr: '6 MM', whiteWidthStr: '1 CM', startXAxisStr: '5.9 CM' },
  { subSlno: 18, name: 'WALK BACKWARDS', fullHeightMm: 4, fullWidthMm: 19, blueWidthMm: 7, whiteWidthMm: 12, startXAxisMm: 63, fullHeightStr: '4 MM', fullWidthStr: '1.9 CM', blueWidthStr: '7 MM', whiteWidthStr: '1.2 CM', startXAxisStr: '6.3 CM' },
  { subSlno: 19, name: 'RUNS', fullHeightMm: 3, fullWidthMm: 23, blueWidthMm: 6, whiteWidthMm: 17, startXAxisMm: 69, fullHeightStr: '3 MM', fullWidthStr: '2.3 CM', blueWidthStr: '6 MM', whiteWidthStr: '1.7CM', startXAxisStr: '6.9 CM' },
  { subSlno: 20, name: 'WALK UP STEPS', fullHeightMm: 4, fullWidthMm: 26, blueWidthMm: 7, whiteWidthMm: 19, startXAxisMm: 70, fullHeightStr: '4 MM', fullWidthStr: '2.6 CM', blueWidthStr: '7 MM', whiteWidthStr: '1.9 CM', startXAxisStr: '7 CM' },
  { subSlno: 21, name: 'KICK BALL FORWARD', fullHeightMm: 4, fullWidthMm: 21, blueWidthMm: 7, whiteWidthMm: 15, startXAxisMm: 78, fullHeightStr: '4 MM', fullWidthStr: '2.1 CM', blueWidthStr: '7 MM', whiteWidthStr: '1.5 CM', startXAxisStr: '7.8 CM' },
  { subSlno: 22, name: 'JUMP UP', fullHeightMm: 3, fullWidthMm: 11, blueWidthMm: 3, whiteWidthMm: 9, startXAxisMm: 94, fullHeightStr: '3 MM', fullWidthStr: '1.1 CM', blueWidthStr: '3 MM', whiteWidthStr: '9 MM', startXAxisStr: '9.4 CM' },
  { subSlno: 23, name: 'THROW BALL OVERHAND', fullHeightMm: 4, fullWidthMm: 29, blueWidthMm: 14, whiteWidthMm: 17, startXAxisMm: 82, fullHeightStr: '4 MM', fullWidthStr: '2.9 CM', blueWidthStr: '1.4 CM', whiteWidthStr: '1.7 CM', startXAxisStr: '8.2 CM' },
  { subSlno: 24, name: 'BROAD JUMP', fullHeightMm: 3, fullWidthMm: 10, blueWidthMm: 3, whiteWidthMm: 7, startXAxisMm: 104, fullHeightStr: '3 MM', fullWidthStr: '1 CM', blueWidthStr: '3 MM', whiteWidthStr: '7 MM', startXAxisStr: '10.4 CM' },
  { subSlno: 25, name: 'BALANCE EACH FOOT 1 SECOND', fullHeightMm: 5, fullWidthMm: 14, blueWidthMm: 7, whiteWidthMm: 7, startXAxisMm: 103, fullHeightStr: '5 MM', fullWidthStr: '1.4 CM', blueWidthStr: '7 MM', whiteWidthStr: '7 MM', startXAxisStr: '10.3 CM' },
  { subSlno: 26, name: 'BALANCE EACH FOOT 2 SECONDS', fullHeightMm: 3, fullWidthMm: 17, blueWidthMm: 6, whiteWidthMm: 11, startXAxisMm: 107, fullHeightStr: '3 MM', fullWidthStr: '1.7 CM', blueWidthStr: '6 MM', whiteWidthStr: '1.1 CM', startXAxisStr: '10.7 CM' },
  { subSlno: 27, name: 'HOPS', fullHeightMm: 3, fullWidthMm: 14, blueWidthMm: 5.5, whiteWidthMm: 8.5, startXAxisMm: 114, fullHeightStr: '3 MM', fullWidthStr: '1.4 CM', blueWidthStr: '5.5 MM', whiteWidthStr: '8.5 MM', startXAxisStr: '11.4 CM' },
  { subSlno: 28, name: 'BALANCE EACH FOOT 3 SECONDS', fullHeightMm: 3, fullWidthMm: 24, blueWidthMm: 10, whiteWidthMm: 14, startXAxisMm: 107, fullHeightStr: '3 MM', fullWidthStr: '2.4 CM', blueWidthStr: '1 CM', whiteWidthStr: '1.4 CM', startXAxisStr: '10.7 CM' },
  { subSlno: 29, name: 'BALANCE EACH FOOT 4 SECS.', fullHeightMm: 3, fullWidthMm: 20, blueWidthMm: 7, whiteWidthMm: 13, startXAxisMm: 117, fullHeightStr: '3 MM', fullWidthStr: '2 CM', blueWidthStr: '7 MM', whiteWidthStr: '1.3 CM', startXAxisStr: '11.7 CM' },
  { subSlno: 30, name: 'BALANCE EACH FOOT 5 SECS.', fullHeightMm: 3, fullWidthMm: 22, blueWidthMm: 8, whiteWidthMm: 14, startXAxisMm: 121, fullHeightStr: '3 MM', fullWidthStr: '2.2 CM', blueWidthStr: '8 MM', whiteWidthStr: '1.4 CM', startXAxisStr: '12.1 CM' },
  { subSlno: 31, name: 'HEEL-TO-TOE WALK', fullHeightMm: 3, fullWidthMm: 22, blueWidthMm: 8, whiteWidthMm: 14, startXAxisMm: 124, fullHeightStr: '3MM', fullWidthStr: '2.2 CM', blueWidthStr: '8 MM', whiteWidthStr: '1.4 CM', startXAxisStr: '12.4 CM' },
  { subSlno: 32, name: 'BALANCE EACH FOOT 6 SECONDS', fullHeightMm: 3, fullWidthMm: 22, blueWidthMm: 8, whiteWidthMm: 14, startXAxisMm: 127, fullHeightStr: '3MM', fullWidthStr: '2.2 CM', blueWidthStr: '8MM', whiteWidthStr: '1.4 CM', startXAxisStr: '12.7 CM' }
];

// 2. Master Dataset: LANGUAGE (39 Milestones)
export const LANGUAGE_EXCEL_DATA = [
  { subSlno: 1, name: 'RESPOND TO BELL', fullHeightMm: 3, fullWidthMm: 3, whiteWidthMm: 0, blueWidthMm: 3, startXAxisMm: 0, fullHeightStr: '3MM', fullWidthStr: '3MM', whiteWidthStr: '0', blueWidthStr: '3MM', startXAxisStr: '0' },
  { subSlno: 2, name: 'VOCALIZES', fullHeightMm: 3, fullWidthMm: 15, whiteWidthMm: 10, blueWidthMm: 5, startXAxisMm: 0, fullHeightStr: '3MM', fullWidthStr: '1.5CM', whiteWidthStr: '1 CM', blueWidthStr: '5MM', startXAxisStr: '0' },
  { subSlno: 3, name: '“OOO/AAH”', fullHeightMm: 3, fullWidthMm: 13, whiteWidthMm: 6, blueWidthMm: 7, startXAxisMm: 4, fullHeightStr: '3MM', fullWidthStr: '1.3 CM', whiteWidthStr: '6 MM', blueWidthStr: '7MM', startXAxisStr: '4MM' },
  { subSlno: 4, name: 'LAUGHS', fullHeightMm: 3, fullWidthMm: 12, whiteWidthMm: 8, blueWidthMm: 4, startXAxisMm: 8, fullHeightStr: '3MM', fullWidthStr: '1.2 CM', whiteWidthStr: '8 MM', blueWidthStr: '4MM', startXAxisStr: '8MM' },
  { subSlno: 5, name: 'SQUEALS', fullHeightMm: 3, fullWidthMm: 20, whiteWidthMm: 9, blueWidthMm: 11, startXAxisMm: 7, fullHeightStr: '3MM', fullWidthStr: '2 CM', whiteWidthStr: '9MM', blueWidthStr: '1.1CM', startXAxisStr: '7MM' },
  { subSlno: 6, name: 'TURN TO RATTLING SOUND', fullHeightMm: 4, fullWidthMm: 17, whiteWidthMm: 11, blueWidthMm: 6, startXAxisMm: 18, fullHeightStr: '4MM', fullWidthStr: '1.7CM', whiteWidthStr: '1.1CM', blueWidthStr: '6MM', startXAxisStr: '1.8 CM' },
  { subSlno: 7, name: 'TURN TO VOICE', fullHeightMm: 3, fullWidthMm: 18, whiteWidthMm: 12, blueWidthMm: 6, startXAxisMm: 22, fullHeightStr: '3MM', fullWidthStr: '1.8 CM', whiteWidthStr: '1.2CM', blueWidthStr: '6MM', startXAxisStr: '2.2 CM' },
  { subSlno: 8, name: 'SINGLE SYLLABLES', fullHeightMm: 3, fullWidthMm: 15, whiteWidthMm: 11, blueWidthMm: 4, startXAxisMm: 29, fullHeightStr: '3MM', fullWidthStr: '1.5CM', whiteWidthStr: '1.1CM', blueWidthStr: '4MM', startXAxisStr: '2.9 CM' },
  { subSlno: 9, name: 'IMITATE SPEECH SOUNDS', fullHeightMm: 3, fullWidthMm: 30, whiteWidthMm: 19, blueWidthMm: 11, startXAxisMm: 18, fullHeightStr: '3MM', fullWidthStr: '3CM', whiteWidthStr: '1.9CM', blueWidthStr: '1.1CM', startXAxisStr: '1.8 CM' },
  { subSlno: 10, name: 'DADA/MAMA NON-SPECIFIC', fullHeightMm: 4, fullWidthMm: 15, whiteWidthMm: 9, blueWidthMm: 6, startXAxisMm: 35, fullHeightStr: '4 MM', fullWidthStr: '1.5CM', whiteWidthStr: '9MM', blueWidthStr: '6MM', startXAxisStr: '3.5 CM' },
  { subSlno: 11, name: 'COMBINE SYLLABLES', fullHeightMm: 3, fullWidthMm: 19, whiteWidthMm: 7, blueWidthMm: 12, startXAxisMm: 35, fullHeightStr: '3MM', fullWidthStr: '1.9CM', whiteWidthStr: '7MM', blueWidthStr: '1.2CM', startXAxisStr: '3.5 CM' },
  { subSlno: 12, name: 'JABBERS', fullHeightMm: 3, fullWidthMm: 27, whiteWidthMm: 11, blueWidthMm: 16, startXAxisMm: 36, fullHeightStr: '3MM', fullWidthStr: '2.7CM', whiteWidthStr: '1.1CM', blueWidthStr: '1.6CM', startXAxisStr: '3.6 CM' },
  { subSlno: 13, name: 'DADA/MAMA SPECIFIC', fullHeightMm: 3, fullWidthMm: 27, whiteWidthMm: 17, blueWidthMm: 10, startXAxisMm: 42, fullHeightStr: '3MM', fullWidthStr: '2.7CM', whiteWidthStr: '1.7CM', blueWidthStr: '1CM', startXAxisStr: '4.2 CM' },
  { subSlno: 14, name: 'ONE WORD', fullHeightMm: 3, fullWidthMm: 23, whiteWidthMm: 15, blueWidthMm: 8, startXAxisMm: 53, fullHeightStr: '3MM', fullWidthStr: '2.3CM', whiteWidthStr: '1.5 CM', blueWidthStr: '8MM', startXAxisStr: '5.3 CM' },
  { subSlno: 15, name: '2 WORDS', fullHeightMm: 3, fullWidthMm: 25, whiteWidthMm: 16, blueWidthMm: 9, startXAxisMm: 56, fullHeightStr: '3MM', fullWidthStr: '2.5CM', whiteWidthStr: '1.6CM', blueWidthStr: '9MM', startXAxisStr: '5.6 CM' },
  { subSlno: 16, name: '3 WORDS', fullHeightMm: 3, fullWidthMm: 27, whiteWidthMm: 18, blueWidthMm: 9, startXAxisMm: 59, fullHeightStr: '3MM', fullWidthStr: '2.7CM', whiteWidthStr: '1.8CM', blueWidthStr: '9MM', startXAxisStr: '5.9 CM' },
  { subSlno: 17, name: '6 WORDS', fullHeightMm: 3, fullWidthMm: 25, whiteWidthMm: 19, blueWidthMm: 6, startXAxisMm: 70, fullHeightStr: '3MM', fullWidthStr: '2.5CM', whiteWidthStr: '1.9CM', blueWidthStr: '6MM', startXAxisStr: '7 CM' },
  { subSlno: 18, name: 'POINT 2 PICTURES', fullHeightMm: 3, fullWidthMm: 15, whiteWidthMm: 9, blueWidthMm: 6, startXAxisMm: 85, fullHeightStr: '3MM', fullWidthStr: '1.5CM', whiteWidthStr: '9MM', blueWidthStr: '6MM', startXAxisStr: '8.5 CM' },
  { subSlno: 19, name: 'COMBINE WORDS', fullHeightMm: 3, fullWidthMm: 17, whiteWidthMm: 13, blueWidthMm: 4, startXAxisMm: 84, fullHeightStr: '3MM', fullWidthStr: '1.7CM', whiteWidthStr: '1.3CM', blueWidthStr: '4MM', startXAxisStr: '8.4 CM' },
  { subSlno: 20, name: 'NAME 1 PICTURE', fullHeightMm: 3, fullWidthMm: 15, whiteWidthMm: 11, blueWidthMm: 4, startXAxisMm: 88, fullHeightStr: '3MM', fullWidthStr: '1.5 CM', whiteWidthStr: '1.1CM', blueWidthStr: '4MM', startXAxisStr: '8.8 CM' },
  { subSlno: 21, name: 'BODY PARTS - 6', fullHeightMm: 3, fullWidthMm: 16, whiteWidthMm: 8, blueWidthMm: 8, startXAxisMm: 87, fullHeightStr: '3MM', fullWidthStr: '1.6CM', whiteWidthStr: '8MM', blueWidthStr: '8MM', startXAxisStr: '8.7 CM' },
  { subSlno: 22, name: 'POINT 4 PICTURES', fullHeightMm: 3, fullWidthMm: 15, whiteWidthMm: 9, blueWidthMm: 6, startXAxisMm: 92, fullHeightStr: '3MM', fullWidthStr: '1.5CM', whiteWidthStr: '9MM', blueWidthStr: '6MM', startXAxisStr: '9.2 CM' },
  { subSlno: 23, name: 'SPEECH HALF UNDERSTANDABLE', fullHeightMm: 3, fullWidthMm: 27, whiteWidthMm: 17, blueWidthMm: 10, startXAxisMm: 84, fullHeightStr: '3MM', fullWidthStr: '2.7CM', whiteWidthStr: '1.7 CM', blueWidthStr: '1CM', startXAxisStr: '8.4 CM' },
  { subSlno: 24, name: 'NAME 4 PICTURES', fullHeightMm: 3, fullWidthMm: 14, whiteWidthMm: 8, blueWidthMm: 6, startXAxisMm: 99, fullHeightStr: '3MM', fullWidthStr: '1.4 CM', whiteWidthStr: '8MM', blueWidthStr: '6MM', startXAxisStr: '9.9 CM' },
  { subSlno: 25, name: 'KNOW 2 ACTIONS', fullHeightMm: 3, fullWidthMm: 16, whiteWidthMm: 10, blueWidthMm: 6, startXAxisMm: 100, fullHeightStr: '3MM', fullWidthStr: '1.6CM', whiteWidthStr: '1CM', blueWidthStr: '6MM', startXAxisStr: '10 CM' },
  { subSlno: 26, name: 'KNOW 2 ADJECTIVES', fullHeightMm: 4, fullWidthMm: 14, whiteWidthMm: 6, blueWidthMm: 8, startXAxisMm: 107, fullHeightStr: '4MM', fullWidthStr: '1.4 CM', whiteWidthStr: '6MM', blueWidthStr: '8MM', startXAxisStr: '10.7 CM' },
  { subSlno: 27, name: 'NAME 1 COLOR', fullHeightMm: 3, fullWidthMm: 17, whiteWidthMm: 11, blueWidthMm: 6, startXAxisMm: 106, fullHeightStr: '3MM', fullWidthStr: '1.7CM', whiteWidthStr: '1.1CM', blueWidthStr: '6MM', startXAxisStr: '10.6 CM' },
  { subSlno: 28, name: 'USE OF 2 OBJECTS', fullHeightMm: 3, fullWidthMm: 15, whiteWidthMm: 10, blueWidthMm: 5, startXAxisMm: 107, fullHeightStr: '3MM', fullWidthStr: '1.5 CM', whiteWidthStr: '1CM', blueWidthStr: '5MM', startXAxisStr: '10.7 CM' },
  { subSlno: 29, name: 'COUNT 1 BLOCK', fullHeightMm: 3, fullWidthMm: 14, whiteWidthMm: 9, blueWidthMm: 5, startXAxisMm: 111, fullHeightStr: '3MM', fullWidthStr: '1.4CM', whiteWidthStr: '9MM', blueWidthStr: '5MM', startXAxisStr: '11.1 CM' },
  { subSlno: 30, name: 'USE OF 3 OBJECTS', fullHeightMm: 3, fullWidthMm: 16, whiteWidthMm: 8, blueWidthMm: 8, startXAxisMm: 110, fullHeightStr: '3MM', fullWidthStr: '1.6CM', whiteWidthStr: '8MM', blueWidthStr: '8MM', startXAxisStr: '11 CM' },
  { subSlno: 31, name: 'KNOW 4 ACTIONS', fullHeightMm: 3, fullWidthMm: 21, whiteWidthMm: 9, blueWidthMm: 12, startXAxisMm: 107, fullHeightStr: '3MM', fullWidthStr: '2.1 CM', whiteWidthStr: '9MM', blueWidthStr: '1.2CM', startXAxisStr: '10.7 CM' },
  { subSlno: 32, name: 'SPEECH ALL UNDERSTANDABLE', fullHeightMm: 3, fullWidthMm: 29, whiteWidthMm: 18, blueWidthMm: 11, startXAxisMm: 99, fullHeightStr: '3MM', fullWidthStr: '2.9 CM', whiteWidthStr: '1.8CM', blueWidthStr: '1.1CM', startXAxisStr: '9.9 CM' },
  { subSlno: 33, name: 'UNDERSTAND 4 PREPOSITIONS', fullHeightMm: 3, fullWidthMm: 25, whiteWidthMm: 13, blueWidthMm: 12, startXAxisMm: 111, fullHeightStr: '3MM', fullWidthStr: '2.5CM', whiteWidthStr: '1.3CM', blueWidthStr: '1.2CM', startXAxisStr: '11.1 CM' },
  { subSlno: 34, name: 'NAME 4 COLOR', fullHeightMm: 3, fullWidthMm: 22, whiteWidthMm: 12, blueWidthMm: 10, startXAxisMm: 113, fullHeightStr: '3MM', fullWidthStr: '2.2CM', whiteWidthStr: '1.2CM', blueWidthStr: '1 CM', startXAxisStr: '11.3 CM' },
  { subSlno: 35, name: 'DEFINE 5 WORDS', fullHeightMm: 3, fullWidthMm: 26, whiteWidthMm: 16, blueWidthMm: 10, startXAxisMm: 117, fullHeightStr: '3MM', fullWidthStr: '2.6CM', whiteWidthStr: '1.6CM', blueWidthStr: '1CM', startXAxisStr: '11.7 CM' },
  { subSlno: 36, name: 'KNOW 3 ADJECTIVES', fullHeightMm: 4, fullWidthMm: 31, whiteWidthMm: 12, blueWidthMm: 19, startXAxisMm: 111, fullHeightStr: '4MM', fullWidthStr: '3.1CM', whiteWidthStr: '1.2CM', blueWidthStr: '1.9CM', startXAxisStr: '11.1 CM' },
  { subSlno: 37, name: 'COUNT 5 BLOCKS', fullHeightMm: 3, fullWidthMm: 15, whiteWidthMm: 10, blueWidthMm: 5, startXAxisMm: 126, fullHeightStr: '3MM', fullWidthStr: '1.5CM', whiteWidthStr: '1CM', blueWidthStr: '5MM', startXAxisStr: '12.6 CM' },
  { subSlno: 38, name: 'OPPOSITES-2', fullHeightMm: 3, fullWidthMm: 25, whiteWidthMm: 17, blueWidthMm: 8, startXAxisMm: 120, fullHeightStr: '3MM', fullWidthStr: '2.5CM', whiteWidthStr: '1.7 CM', blueWidthStr: '8MM', startXAxisStr: '12 CM' },
  { subSlno: 39, name: 'DEFINE 7 WORDS', fullHeightMm: 3, fullWidthMm: 25, whiteWidthMm: 15, blueWidthMm: 10, startXAxisMm: 125, fullHeightStr: '3MM', fullWidthStr: '2.5CM', whiteWidthStr: '1.5CM', blueWidthStr: '1CM', startXAxisStr: '12.5 CM' }
];

// 3. Master Dataset: FINE MOTOR - ADAPTIVE (29 Milestones)
export const FINE_MOTOR_EXCEL_DATA = [
  { subSlno: 1, name: 'FOLLOW TO MIDLINE', fullHeightMm: 5, fullWidthMm: 9, whiteWidthMm: 3, blueWidthMm: 6, startXAxisMm: 0, fullHeightStr: '5 MM', fullWidthStr: '9MM', whiteWidthStr: '3MM', blueWidthStr: '9 MM', startXAxisStr: '0' },
  { subSlno: 2, name: 'FOLLOW PAST MIDLINE', fullHeightMm: 5, fullWidthMm: 13, whiteWidthMm: 8, blueWidthMm: 5, startXAxisMm: 5, fullHeightStr: '5 MM', fullWidthStr: '1.3 CM', whiteWidthStr: '8 MM', blueWidthStr: '5 MM', startXAxisStr: '5MM' },
  { subSlno: 3, name: 'GRASP RATTLE', fullHeightMm: 5, fullWidthMm: 8, whiteWidthMm: 6, blueWidthMm: 2, startXAxisMm: 17, fullHeightStr: '5 MM', fullWidthStr: '8 MM', whiteWidthStr: '6 MM', blueWidthStr: '2 MM', startXAxisStr: '1.7 CM' },
  { subSlno: 4, name: 'HANDS TOGETHER', fullHeightMm: 5, fullWidthMm: 11, whiteWidthMm: 4, blueWidthMm: 7, startXAxisMm: 13, fullHeightStr: '5 MM', fullWidthStr: '1.1 CM', whiteWidthStr: '4 MM', blueWidthStr: '7 MM', startXAxisStr: '1.3 CM' },
  { subSlno: 5, name: 'FOLLOW 180°', fullHeightMm: 3, fullWidthMm: 14, whiteWidthMm: 9, blueWidthMm: 5, startXAxisMm: 15, fullHeightStr: '3 MM', fullWidthStr: '1.9 CM', whiteWidthStr: '9 MM', blueWidthStr: '5 MM', startXAxisStr: '1.5 CM' },
  { subSlno: 6, name: 'REGARD RAISIN', fullHeightMm: 3, fullWidthMm: 15, whiteWidthMm: 10, blueWidthMm: 5, startXAxisMm: 18, fullHeightStr: '3 MM', fullWidthStr: '1.5 CM', whiteWidthStr: '1 CM', blueWidthStr: '5 MM', startXAxisStr: '1.8 CM' },
  { subSlno: 7, name: 'REACHES', fullHeightMm: 3, fullWidthMm: 8, whiteWidthMm: 5, blueWidthMm: 3, startXAxisMm: 28, fullHeightStr: '3 MM', fullWidthStr: '8 MM', whiteWidthStr: '5 MM', blueWidthStr: '3 MM', startXAxisStr: '2.8 CM' },
  { subSlno: 8, name: 'LOOK FOR YARN', fullHeightMm: 3, fullWidthMm: 12, whiteWidthMm: 8, blueWidthMm: 4, startXAxisMm: 32, fullHeightStr: '3 MM', fullWidthStr: '1.2 CM', whiteWidthStr: '8 MM', blueWidthStr: '4 MM', startXAxisStr: '3.2 CM' },
  { subSlno: 9, name: 'RAKE RAISIN', fullHeightMm: 3, fullWidthMm: 9, whiteWidthMm: 5, blueWidthMm: 4, startXAxisMm: 35, fullHeightStr: '3 MM', fullWidthStr: '9 CM', whiteWidthStr: '5 MM', blueWidthStr: '4 MM', startXAxisStr: '3.5 CM' },
  { subSlno: 10, name: 'PASS CUBE', fullHeightMm: 3, fullWidthMm: 13, whiteWidthMm: 9, blueWidthMm: 4, startXAxisMm: 32, fullHeightStr: '3 MM', fullWidthStr: '1.3CM', whiteWidthStr: '9MM', blueWidthStr: '4MM', startXAxisStr: '3.2CM' },
  { subSlno: 11, name: 'TAKE 2 CUBES', fullHeightMm: 3, fullWidthMm: 16, whiteWidthMm: 7, blueWidthMm: 9, startXAxisMm: 35, fullHeightStr: '3 MM', fullWidthStr: '1.6cm', whiteWidthStr: '7mm', blueWidthStr: '9mm', startXAxisStr: '3.5 CM' },
  { subSlno: 12, name: 'THUMB-FINGER GRASP', fullHeightMm: 5, fullWidthMm: 12, whiteWidthMm: 8, blueWidthMm: 4, startXAxisMm: 43, fullHeightStr: '5 MM', fullWidthStr: '1.2 CM', whiteWidthStr: '8 MM', blueWidthStr: '4 MM', startXAxisStr: '4.3 CM' },
  { subSlno: 13, name: 'BANG 2 CUBES HELD IN HANDS', fullHeightMm: 5, fullWidthMm: 18, whiteWidthMm: 13, blueWidthMm: 5, startXAxisMm: 41, fullHeightStr: '5 MM', fullWidthStr: '1.8 CM', whiteWidthStr: '1.3 CM', blueWidthStr: '5 MM', startXAxisStr: '4.1 CM' },
  { subSlno: 14, name: 'PUT BLOCK IN CUP', fullHeightMm: 3, fullWidthMm: 16, whiteWidthMm: 11, blueWidthMm: 5, startXAxisMm: 55, fullHeightStr: '3 MM', fullWidthStr: '1.6cm', whiteWidthStr: '1.1cm', blueWidthStr: '5mm', startXAxisStr: '5.5cm' },
  { subSlno: 15, name: 'SCRIBBLES', fullHeightMm: 3, fullWidthMm: 19, whiteWidthMm: 12, blueWidthMm: 7, startXAxisMm: 63, fullHeightStr: '3 MM', fullWidthStr: '1.9cm', whiteWidthStr: '1.2cm', blueWidthStr: '7mm', startXAxisStr: '6.3cm' },
  { subSlno: 16, name: 'DUMP RAISIN, DEMONSTRATED', fullHeightMm: 3, fullWidthMm: 24, whiteWidthMm: 11, blueWidthMm: 13, startXAxisMm: 67, fullHeightStr: '3 MM', fullWidthStr: '2.4 cm', whiteWidthStr: '1.1cm', blueWidthStr: '1.3cm', startXAxisStr: '6.7cm' },
  { subSlno: 17, name: 'TOWER OF 2 CUBES', fullHeightMm: 3, fullWidthMm: 29, whiteWidthMm: 19, blueWidthMm: 10, startXAxisMm: 69, fullHeightStr: '3 MM', fullWidthStr: '2.9cm', whiteWidthStr: '1.9cm', blueWidthStr: '1cm', startXAxisStr: '6.9 cm' },
  { subSlno: 18, name: 'TOWER OF 4 CUBES', fullHeightMm: 3, fullWidthMm: 19, whiteWidthMm: 15, blueWidthMm: 4, startXAxisMm: 80, fullHeightStr: '3 MM', fullWidthStr: '1.9cm', whiteWidthStr: '1.5cm', blueWidthStr: '4mm', startXAxisStr: '8 cm' },
  { subSlno: 19, name: 'TOWER OF 6 CUBES', fullHeightMm: 3, fullWidthMm: 16, whiteWidthMm: 10, blueWidthMm: 6, startXAxisMm: 91, fullHeightStr: '3 MM', fullWidthStr: '1.6 cm', whiteWidthStr: '1cm', blueWidthStr: '6mm', startXAxisStr: '9.1 cm' },
  { subSlno: 20, name: 'IMITATE VERTICAL LINE', fullHeightMm: 2, fullWidthMm: 14, whiteWidthMm: 9, blueWidthMm: 5, startXAxisMm: 101, fullHeightStr: '2 MM', fullWidthStr: '1.4cm', whiteWidthStr: '9 mm', blueWidthStr: '5mm', startXAxisStr: '10.1 cm' },
  { subSlno: 21, name: 'TOWER OF 8 CUBES', fullHeightMm: 3, fullWidthMm: 18, whiteWidthMm: 9, blueWidthMm: 9, startXAxisMm: 100, fullHeightStr: '3 MM', fullWidthStr: '1.8cm', whiteWidthStr: '9mm', blueWidthStr: '9mm', startXAxisStr: '10 cm' },
  { subSlno: 22, name: 'THUMB WIGGLE', fullHeightMm: 3, fullWidthMm: 14, whiteWidthMm: 9, blueWidthMm: 5, startXAxisMm: 107, fullHeightStr: '3 MM', fullWidthStr: '1.4cm', whiteWidthStr: '9mm', blueWidthStr: '5mm', startXAxisStr: '10.7cm' },
  { subSlno: 23, name: 'COPY ◯', fullHeightMm: 3, fullWidthMm: 12, whiteWidthMm: 8, blueWidthMm: 4, startXAxisMm: 114, fullHeightStr: '3 MM', fullWidthStr: '1.2cm', whiteWidthStr: '8mm', blueWidthStr: '4mm', startXAxisStr: '11.4cm' },
  { subSlno: 24, name: 'DRAW PERSON 3 PTS', fullHeightMm: 2, fullWidthMm: 16, whiteWidthMm: 10, blueWidthMm: 6, startXAxisMm: 117, fullHeightStr: '2 MM', fullWidthStr: '1.6cm', whiteWidthStr: '1cm', blueWidthStr: '6mm', startXAxisStr: '11.7cm' },
  { subSlno: 25, name: 'COPY +', fullHeightMm: 3, fullWidthMm: 17, whiteWidthMm: 10, blueWidthMm: 7, startXAxisMm: 117, fullHeightStr: '3 MM', fullWidthStr: '1.7cm', whiteWidthStr: '1cm', blueWidthStr: '7mm', startXAxisStr: '11.7cm' },
  { subSlno: 26, name: 'PICK LONGER LINE', fullHeightMm: 3, fullWidthMm: 29, whiteWidthMm: 12, blueWidthMm: 17, startXAxisMm: 113, fullHeightStr: '3 MM', fullWidthStr: '2.9cm', whiteWidthStr: '1.2cm', blueWidthStr: '1.7 cm', startXAxisStr: '11.3cm' },
  { subSlno: 27, name: 'COPY DEMONSTR.', fullHeightMm: 3, fullWidthMm: 18, whiteWidthMm: 12, blueWidthMm: 6, startXAxisMm: 125, fullHeightStr: '3mm', fullWidthStr: '1.8cm', whiteWidthStr: '1.2cm', blueWidthStr: '6mm', startXAxisStr: '12.5 cm' },
  { subSlno: 28, name: 'DRAW PERSON 6 PARTS', fullHeightMm: 3, fullWidthMm: 19, whiteWidthMm: 13, blueWidthMm: 6, startXAxisMm: 126, fullHeightStr: '3mm', fullWidthStr: '1.9cm', whiteWidthStr: '1.3cm', blueWidthStr: '6mm', startXAxisStr: '12.6 cm' },
  { subSlno: 29, name: 'COPY ▢', fullHeightMm: 3, fullWidthMm: 16, whiteWidthMm: 11, blueWidthMm: 5, startXAxisMm: 134, fullHeightStr: '3mm', fullWidthStr: '1.6cm', whiteWidthStr: '1.1cm', blueWidthStr: '5mm', startXAxisStr: '13.4 cm' }
];

// 4. Master Dataset: PERSONAL - SOCIAL (25 Milestones)
export const PERSONAL_SOCIAL_EXCEL_DATA = [
  { subSlno: 1, name: 'REGARD FACE', fullHeightMm: 5, fullWidthMm: 6, whiteWidthMm: 0, blueWidthMm: 6, startXAxisMm: 0, fullHeightStr: '5 mm', fullWidthStr: '6mm', whiteWidthStr: '0', blueWidthStr: '6mm', startXAxisStr: '0' },
  { subSlno: 2, name: 'SMILE RESPONSIVELY', fullHeightMm: 5, fullWidthMm: 9, whiteWidthMm: 6, blueWidthMm: 3, startXAxisMm: 0, fullHeightStr: '5mm', fullWidthStr: '9mm', whiteWidthStr: '6mm', blueWidthStr: '3mm', startXAxisStr: '0' },
  { subSlno: 3, name: 'SMILE SPONTANEOUSLY', fullHeightMm: 5, fullWidthMm: 12, whiteWidthMm: 8, blueWidthMm: 4, startXAxisMm: 0, fullHeightStr: '5mm', fullWidthStr: '1.2cm', whiteWidthStr: '8mm', blueWidthStr: '4mm', startXAxisStr: '0' },
  { subSlno: 4, name: 'REGARD OWN HAND', fullHeightMm: 3, fullWidthMm: 20, whiteWidthMm: 14, blueWidthMm: 6, startXAxisMm: 5, fullHeightStr: '3mm', fullWidthStr: '2cm', whiteWidthStr: '1.4cm', blueWidthStr: '6mm', startXAxisStr: '5 mm' },
  { subSlno: 5, name: 'WORK FOR TOY', fullHeightMm: 3, fullWidthMm: 11, whiteWidthMm: 7, blueWidthMm: 4, startXAxisMm: 27, fullHeightStr: '3mm', fullWidthStr: '1.1cm', whiteWidthStr: '7mm', blueWidthStr: '4mm', startXAxisStr: '2.7 cm' },
  { subSlno: 6, name: 'FEED SELF', fullHeightMm: 3, fullWidthMm: 10, whiteWidthMm: 7, blueWidthMm: 3, startXAxisMm: 31, fullHeightStr: '3mm', fullWidthStr: '1 cm', whiteWidthStr: '7mm', blueWidthStr: '3mm', startXAxisStr: '3.1 cm' },
  { subSlno: 7, name: 'PLAY PAT-A-CAKE', fullHeightMm: 3, fullWidthMm: 18, whiteWidthMm: 13, blueWidthMm: 5, startXAxisMm: 42, fullHeightStr: '3 mm', fullWidthStr: '1.8 cm', whiteWidthStr: '1.3cm', blueWidthStr: '5mm', startXAxisStr: '4.2 cm' },
  { subSlno: 8, name: 'INDICATE WANTS', fullHeightMm: 3, fullWidthMm: 24, whiteWidthMm: 15, blueWidthMm: 9, startXAxisMm: 43, fullHeightStr: '3 mm', fullWidthStr: '2.4 cm', whiteWidthStr: '1.5cm', blueWidthStr: '9 mm', startXAxisStr: '4.3 cm' },
  { subSlno: 9, name: 'WAVE BYE-BYE', fullHeightMm: 3, fullWidthMm: 30, whiteWidthMm: 10, blueWidthMm: 20, startXAxisMm: 41, fullHeightStr: '3mm', fullWidthStr: '3cm', whiteWidthStr: '1 cm', blueWidthStr: '2 cm', startXAxisStr: '4.1 cm' },
  { subSlno: 10, name: 'PLAY BALL WITH EXAMINER', fullHeightMm: 3, fullWidthMm: 25, whiteWidthMm: 10, blueWidthMm: 15, startXAxisMm: 54, fullHeightStr: '3mm', fullWidthStr: '2.5cm', whiteWidthStr: '1 cm', blueWidthStr: '1.5 cm', startXAxisStr: '5.4 cm' },
  { subSlno: 11, name: 'IMITATE ACTIVITIES', fullHeightMm: 3, fullWidthMm: 24, whiteWidthMm: 10, blueWidthMm: 14, startXAxisMm: 55, fullHeightStr: '3mm', fullWidthStr: '2.4cm', whiteWidthStr: '1cm', blueWidthStr: '1.4cm', startXAxisStr: '5.5 cm' },
  { subSlno: 12, name: 'DRINK FROM CUP', fullHeightMm: 3, fullWidthMm: 34, whiteWidthMm: 26, blueWidthMm: 8, startXAxisMm: 50, fullHeightStr: '3mm', fullWidthStr: '3.4cm', whiteWidthStr: '2.6cm', blueWidthStr: '8mm', startXAxisStr: '5 cm' },
  { subSlno: 13, name: 'HELP IN HOUSE', fullHeightMm: 3, fullWidthMm: 19, whiteWidthMm: 13, blueWidthMm: 6, startXAxisMm: 65, fullHeightStr: '3mm', fullWidthStr: '1.9cm', whiteWidthStr: '1.3cm', blueWidthStr: '6mm', startXAxisStr: '6.5cm' },
  { subSlno: 14, name: 'USE SPOON/FORK', fullHeightMm: 3, fullWidthMm: 25, whiteWidthMm: 19, blueWidthMm: 6, startXAxisMm: 66, fullHeightStr: '3mm', fullWidthStr: '2.5cm', whiteWidthStr: '1.9cm', blueWidthStr: '6mm', startXAxisStr: '6.6cm' },
  { subSlno: 15, name: 'REMOVE GARMENT', fullHeightMm: 3, fullWidthMm: 31, whiteWidthMm: 24, blueWidthMm: 7, startXAxisMm: 68, fullHeightStr: '3mm', fullWidthStr: '3.1cm', whiteWidthStr: '2.4cm', blueWidthStr: '7 mm', startXAxisStr: '6.8 cm' },
  { subSlno: 16, name: 'FEED DOLL', fullHeightMm: 3, fullWidthMm: 25, whiteWidthMm: 15, blueWidthMm: 10, startXAxisMm: 75, fullHeightStr: '3mm', fullWidthStr: '2.5cm', whiteWidthStr: '1.5cm', blueWidthStr: '1cm', startXAxisStr: '7.5 cm' },
  { subSlno: 17, name: 'PUT ON CLOTHING', fullHeightMm: 3, fullWidthMm: 13, whiteWidthMm: 10, blueWidthMm: 3, startXAxisMm: 93, fullHeightStr: '3mm', fullWidthStr: '1.3 cm', whiteWidthStr: '1 cm', blueWidthStr: '3 mm', startXAxisStr: '9.3cm' },
  { subSlno: 18, name: 'BRUSH TEETH WITH HELP', fullHeightMm: 3, fullWidthMm: 29, whiteWidthMm: 23, blueWidthMm: 6, startXAxisMm: 80, fullHeightStr: '3mm', fullWidthStr: '2.9 cm', whiteWidthStr: '2.3cm', blueWidthStr: '6mm', startXAxisStr: '8cm' },
  { subSlno: 19, name: 'WASH & DRY HANDS', fullHeightMm: 3, fullWidthMm: 23, whiteWidthMm: 13, blueWidthMm: 10, startXAxisMm: 91, fullHeightStr: '3mm', fullWidthStr: '2.3 cm', whiteWidthStr: '1.3 cm', blueWidthStr: '1 cm', startXAxisStr: '9.1 cm' },
  { subSlno: 20, name: 'NAME FRIEND', fullHeightMm: 3, fullWidthMm: 11, whiteWidthMm: 7, blueWidthMm: 4, startXAxisMm: 103, fullHeightStr: '3mm', fullWidthStr: '1.1cm', whiteWidthStr: '7mm', blueWidthStr: '4mm', startXAxisStr: '10.3 cm' },
  { subSlno: 21, name: 'PUT ON T-SHIRT', fullHeightMm: 3, fullWidthMm: 14, whiteWidthMm: 10, blueWidthMm: 4, startXAxisMm: 103, fullHeightStr: '3mm', fullWidthStr: '1.4cm', whiteWidthStr: '1cm', blueWidthStr: '4 mm', startXAxisStr: '10.3cm' },
  { subSlno: 22, name: 'DRESS, NO HELP', fullHeightMm: 3, fullWidthMm: 19, whiteWidthMm: 12, blueWidthMm: 7, startXAxisMm: 112, fullHeightStr: '3mm', fullWidthStr: '1.9cm', whiteWidthStr: '1.2cm', blueWidthStr: '7cm', startXAxisStr: '11.2 cm' },
  { subSlno: 23, name: 'PLAY BOARD/CARD GAMES', fullHeightMm: 3, fullWidthMm: 19, whiteWidthMm: 13, blueWidthMm: 6, startXAxisMm: 109, fullHeightStr: '3mm', fullWidthStr: '1.9cm', whiteWidthStr: '1.3cm', blueWidthStr: '6mm', startXAxisStr: '10.9 cm' },
  { subSlno: 24, name: 'BRUSH TEETH, NO HELP', fullHeightMm: 3, fullWidthMm: 30, whiteWidthMm: 20, blueWidthMm: 10, startXAxisMm: 108, fullHeightStr: '3mm', fullWidthStr: '3cm', whiteWidthStr: '2cm', blueWidthStr: '1cm', startXAxisStr: '10.8 cm' },
  { subSlno: 25, name: 'PREPARE CEREAL', fullHeightMm: 3, fullWidthMm: 27, whiteWidthMm: 17, blueWidthMm: 10, startXAxisMm: 112, fullHeightStr: '3mm', fullWidthStr: '2.7cm', whiteWidthStr: '1.7cm', blueWidthStr: '1mm', startXAxisStr: '11.2 cm' }
];

// Geometric Age Ticks across 150 mm (12 equal columns of 12.5 mm each)
// 0 to 24m = 8 columns (100 mm), 2y to 6y = 4 columns (50 mm)
export const AGE_COLUMNS = [
  { ageStr: '0', ageMonths: 0, xMm: 0, isMajor: false },
  { ageStr: '2', ageMonths: 2, xMm: 12.5, isMajor: true },
  { ageStr: '4', ageMonths: 4, xMm: 25.0, isMajor: true },
  { ageStr: '6', ageMonths: 6, xMm: 37.5, isMajor: true },
  { ageStr: '9', ageMonths: 9, xMm: 50.0, isMajor: true },
  { ageStr: '12', ageMonths: 12, xMm: 62.5, isMajor: true },
  { ageStr: '15', ageMonths: 15, xMm: 75.0, isMajor: true },
  { ageStr: '18', ageMonths: 18, xMm: 87.5, isMajor: true },
  { ageStr: '24', ageMonths: 24, xMm: 100.0, isMajor: true },
  { ageStr: '3', ageMonths: 36, xMm: 112.5, isMajor: true, isYear: true },
  { ageStr: '4', ageMonths: 48, xMm: 125.0, isMajor: true, isYear: true },
  { ageStr: '5', ageMonths: 60, xMm: 137.5, isMajor: true, isYear: true },
  { ageStr: '6', ageMonths: 72, xMm: 150.0, isMajor: true, isYear: true }
];

// Complete Set of Denver II Axis Indication Ticks across 150 mm geometric scale (41 ticks)
export const AXIS_TICKS = [
  { ageStr: '', ageMonths: 0, xMm: 0, isMajor: false },
  { ageStr: '', ageMonths: 1, xMm: 6.25, isMajor: false },
  { ageStr: '2', ageMonths: 2, xMm: 12.5, isMajor: true },
  { ageStr: '', ageMonths: 3, xMm: 18.75, isMajor: false },
  { ageStr: '4', ageMonths: 4, xMm: 25.0, isMajor: true },
  { ageStr: '', ageMonths: 5, xMm: 31.25, isMajor: false },
  { ageStr: '6', ageMonths: 6, xMm: 37.5, isMajor: true },
  { ageStr: '', ageMonths: 7, xMm: 41.667, isMajor: false },
  { ageStr: '', ageMonths: 8, xMm: 45.833, isMajor: false },
  { ageStr: '9', ageMonths: 9, xMm: 50.0, isMajor: true },
  { ageStr: '', ageMonths: 10, xMm: 54.167, isMajor: false },
  { ageStr: '', ageMonths: 11, xMm: 58.333, isMajor: false },
  { ageStr: '12', ageMonths: 12, xMm: 62.5, isMajor: true },
  { ageStr: '', ageMonths: 13, xMm: 66.667, isMajor: false },
  { ageStr: '', ageMonths: 14, xMm: 70.833, isMajor: false },
  { ageStr: '15', ageMonths: 15, xMm: 75.0, isMajor: true },
  { ageStr: '', ageMonths: 16, xMm: 79.167, isMajor: false },
  { ageStr: '', ageMonths: 17, xMm: 83.333, isMajor: false },
  { ageStr: '18', ageMonths: 18, xMm: 87.5, isMajor: true },
  { ageStr: '', ageMonths: 19, xMm: 89.583, isMajor: false },
  { ageStr: '', ageMonths: 20, xMm: 91.667, isMajor: false },
  { ageStr: '', ageMonths: 21, xMm: 93.75, isMajor: false },
  { ageStr: '', ageMonths: 22, xMm: 95.833, isMajor: false },
  { ageStr: '', ageMonths: 23, xMm: 97.917, isMajor: false },
  { ageStr: '24', ageMonths: 24, xMm: 100.0, isMajor: true },
  { ageStr: '', ageMonths: 27, xMm: 103.125, isMajor: false, isYear: true },
  { ageStr: '', ageMonths: 30, xMm: 106.25, isMajor: false, isYear: true },
  { ageStr: '', ageMonths: 33, xMm: 109.375, isMajor: false, isYear: true },
  { ageStr: '3', ageMonths: 36, xMm: 112.5, isMajor: true, isYear: true },
  { ageStr: '', ageMonths: 39, xMm: 115.625, isMajor: false, isYear: true },
  { ageStr: '', ageMonths: 42, xMm: 118.75, isMajor: false, isYear: true },
  { ageStr: '', ageMonths: 45, xMm: 121.875, isMajor: false, isYear: true },
  { ageStr: '4', ageMonths: 48, xMm: 125.0, isMajor: true, isYear: true },
  { ageStr: '', ageMonths: 51, xMm: 128.125, isMajor: false, isYear: true },
  { ageStr: '', ageMonths: 54, xMm: 131.25, isMajor: false, isYear: true },
  { ageStr: '', ageMonths: 57, xMm: 134.375, isMajor: false, isYear: true },
  { ageStr: '5', ageMonths: 60, xMm: 137.5, isMajor: true, isYear: true },
  { ageStr: '', ageMonths: 63, xMm: 140.625, isMajor: false, isYear: true },
  { ageStr: '', ageMonths: 66, xMm: 143.75, isMajor: false, isYear: true },
  { ageStr: '', ageMonths: 69, xMm: 146.875, isMajor: false, isYear: true },
  { ageStr: '6', ageMonths: 72, xMm: 150.0, isMajor: true, isYear: true }
];

/**
 * Maps child's age in months (0-72) to precise continuous horizontal millimeters (0-150.0 mm)
 * along the calibrated Denver II geometric scale.
 */
export const getDenverAgeLineMm = (ageMonths) => {
  const m = Math.max(0, Math.min(Number(ageMonths) || 0, 72));
  if (m <= 24) {
    for (let i = 0; i < 8; i++) {
      const c1 = AGE_COLUMNS[i];
      const c2 = AGE_COLUMNS[i + 1];
      if (m <= c2.ageMonths) {
        const frac = (m - c1.ageMonths) / (c2.ageMonths - c1.ageMonths);
        return c1.xMm + frac * (c2.xMm - c1.xMm);
      }
    }
    return 100.0;
  } else {
    return 100.0 + ((m - 24) / 48) * 50.0;
  }
};
