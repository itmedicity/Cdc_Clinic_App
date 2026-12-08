// Official Denver II (DDST) Master Dataset - 125 Standardized Developmental Items
// Sectors: Personal - Social, Fine Motor - Adaptive, Language, Gross Motor
import {
  GROSS_MOTOR_EXCEL_DATA,
  LANGUAGE_EXCEL_DATA,
  FINE_MOTOR_EXCEL_DATA,
  PERSONAL_SOCIAL_EXCEL_DATA,
  AGE_COLUMNS,
  AXIS_TICKS,
  getDenverAgeLineMm
} from './denverExcelData';

export {
  GROSS_MOTOR_EXCEL_DATA,
  LANGUAGE_EXCEL_DATA,
  FINE_MOTOR_EXCEL_DATA,
  PERSONAL_SOCIAL_EXCEL_DATA,
  AGE_COLUMNS,
  AXIS_TICKS,
  getDenverAgeLineMm
};
// Percentiles: p25 (start of white bar), p50 (needle tick in white bar), p75 (end of white bar / start of blue bar), p90 (end of blue bar)
// Exact measurements:
// - whiteSpan: p75 - p25 (span of the white portion in months)
// - blueSpan: p90 - p75 (span of the light cyan-blue portion in months)
// - totalSpan: p90 - p25 (total milestone bar width in months)
// - widthMm: total physical width in mm on standard printed Denver II sheet (154.8 mm active width)

// Standard physical dimensions for Denver II sheet printed on standard A4 paper:
// Active chart width (0m to 72m) is calibrated to 160.0 mm (16.0 cm) across 12 equal-width columns (13.33 mm each).
// Active chart height (0 to 22.8 cm) is calibrated to 228.0 mm (22.8 cm) matching the reference sheet.
export const STANDARD_DENVER_CHART_WIDTH_MM = 160.0;
export const STANDARD_DENVER_CHART_HEIGHT_MM = 228.0;
export const STANDARD_DENVER_WIDTH_CM = 16.0;
export const STANDARD_DENVER_HEIGHT_CM = 22.8;
export const STANDARD_DENVER_CANVAS_HEIGHT_PX = 912;
export const STANDARD_DENVER_CANVAS_WIDTH_PX = 640;
export const DENVER_ASPECT_RATIO = 16.0 / 22.8; // ~0.701754

/**
 * Official Denver II Horizontal Age Scale Calibration Specification:
 * Calibrated against Denver II Reference Form image ticks (0m to 72m):
 *   0m: 113 px, 2m: 220 px, 4m: 326 px, 6m: 433 px, 9m: 537 px, 12m: 643 px,
 *   15m: 749 px, 18m: 855 px, 24m: 957 px, 36m: 1064 px, 48m: 1170 px,
 *   60m: 1279 px, 72m: 1383 px.
 * Active Grid Span = 1383 - 113 = 1270 px (154.80 mm).
 */
export const USER_DENVER_TICKS = [
  { a: 0, x: 113, label: '', isMajor: false },
  { a: 2, x: 220, label: '2', isMajor: true },
  { a: 4, x: 326, label: '4', isMajor: true },
  { a: 6, x: 433, label: '6', isMajor: true },
  { a: 9, x: 537, label: '9', isMajor: true },
  { a: 12, x: 643, label: '12', isMajor: true },
  { a: 15, x: 749, label: '15', isMajor: true },
  { a: 18, x: 855, label: '18', isMajor: true },
  { a: 24, x: 957, label: '24', isMajor: true },
  { a: 36, x: 1064, label: '3', isMajor: true, isYear: true },
  { a: 48, x: 1170, label: '4', isMajor: true, isYear: true },
  { a: 60, x: 1279, label: '5', isMajor: true, isYear: true },
  { a: 72, x: 1383, label: '6', isMajor: true, isYear: true }
];

export const DENVER_GRID_X_MIN = 113;
export const DENVER_GRID_X_MAX = 1383;
export const DENVER_GRID_WIDTH_PX = DENVER_GRID_X_MAX - DENVER_GRID_X_MIN; // 1270 px

export const DENVER_SCALE_CONFIG = {
  chartWidthMm: STANDARD_DENVER_CHART_WIDTH_MM,
  gridWidthPx: DENVER_GRID_WIDTH_PX,
  xMinPx: DENVER_GRID_X_MIN,
  xMaxPx: DENVER_GRID_X_MAX,
  monthsSection: {
    startMonth: 0,
    endMonth: 24,
    spanMonths: 24,
    xMin: 113,
    xMax: 957,
    spanPx: 844,
    pctWidth: +(((957 - 113) / 1270) * 100).toFixed(4)
  },
  yearsSection: {
    startMonth: 24,
    endMonth: 72,
    spanMonths: 48,
    xMin: 957,
    xMax: 1383,
    spanPx: 426,
    pctWidth: +(((1383 - 957) / 1270) * 100).toFixed(4)
  }
};

export const DENVER_SCALE_INTERVALS = USER_DENVER_TICKS.slice(0, -1).map((t1, idx) => {
  const t2 = USER_DENVER_TICKS[idx + 1];
  const startPct = +(((t1.x - DENVER_GRID_X_MIN) / DENVER_GRID_WIDTH_PX) * 100).toFixed(4);
  const endPct = +(((t2.x - DENVER_GRID_X_MIN) / DENVER_GRID_WIDTH_PX) * 100).toFixed(4);
  const startMm = +(((t1.x - DENVER_GRID_X_MIN) / DENVER_GRID_WIDTH_PX) * STANDARD_DENVER_CHART_WIDTH_MM).toFixed(2);
  const endMm = +(((t2.x - DENVER_GRID_X_MIN) / DENVER_GRID_WIDTH_PX) * STANDARD_DENVER_CHART_WIDTH_MM).toFixed(2);
  const dx = t2.x - t1.x;
  const da = t2.a - t1.a;
  return {
    col: idx + 1,
    startAge: t1.a,
    endAge: t2.a,
    startPx: t1.x,
    endPx: t2.x,
    dx,
    da,
    startPct,
    endPct,
    startMm,
    endMm,
    scaleMm: +((endMm - startMm) / da).toFixed(3),
    scalePct: +((endPct - startPct) / da).toFixed(4)
  };
});

export const ROW_OFFSETS = {
  'PERSONAL - SOCIAL': 0,
  'FINE MOTOR - ADAPTIVE': 5,
  'LANGUAGE': 13,
  'GROSS MOTOR': 29
};

export const TOTAL_CHART_ROWS = 61;

export const DENVER_AXIS_TICKS = [
  // MONTHS SECTION (0 to 24m)
  { month: 0, label: '', isMajor: false },
  { month: 1, label: '', isMajor: false },
  { month: 2, label: '2', isMajor: true },
  { month: 3, label: '', isMajor: false },
  { month: 4, label: '4', isMajor: true },
  { month: 5, label: '', isMajor: false },
  { month: 6, label: '6', isMajor: true },
  { month: 7, label: '', isMajor: false },
  { month: 8, label: '', isMajor: false },
  { month: 9, label: '9', isMajor: true },
  { month: 10, label: '', isMajor: false },
  { month: 11, label: '', isMajor: false },
  { month: 12, label: '12', isMajor: true },
  { month: 13, label: '', isMajor: false },
  { month: 14, label: '', isMajor: false },
  { month: 15, label: '15', isMajor: true },
  { month: 16, label: '', isMajor: false },
  { month: 17, label: '', isMajor: false },
  { month: 18, label: '18', isMajor: true },
  { month: 19, label: '', isMajor: false },
  { month: 20, label: '', isMajor: false },
  { month: 21, label: '', isMajor: false },
  { month: 22, label: '', isMajor: false },
  { month: 23, label: '', isMajor: false },
  { month: 24, label: '24', isMajor: true },

  // YEARS SECTION (2 to 6y / 24 to 72m) - 3 intermediate ticks per year (quarters)
  { month: 27, label: '', isMajor: false, isYear: true },
  { month: 30, label: '', isMajor: false, isYear: true },
  { month: 33, label: '', isMajor: false, isYear: true },
  { month: 36, label: '3', isMajor: true, isYear: true },
  { month: 39, label: '', isMajor: false, isYear: true },
  { month: 42, label: '', isMajor: false, isYear: true },
  { month: 45, label: '', isMajor: false, isYear: true },
  { month: 48, label: '4', isMajor: true, isYear: true },
  { month: 51, label: '', isMajor: false, isYear: true },
  { month: 54, label: '', isMajor: false, isYear: true },
  { month: 57, label: '', isMajor: false, isYear: true },
  { month: 60, label: '5', isMajor: true, isYear: true },
  { month: 63, label: '', isMajor: false, isYear: true },
  { month: 66, label: '', isMajor: false, isYear: true },
  { month: 69, label: '', isMajor: false, isYear: true },
  { month: 72, label: '6', isMajor: true, isYear: true }
];

/**
 * Denver II Piecewise Linear X-Axis Calculation Formula:
 * For an item whose age position falls between two printed ticks,
 * interpolate between the corresponding coordinates:
 *   x(a) = x1 + ((a - a1) / (a2 - a1)) * (x2 - x1)
 * Where:
 *   a = age position in months (0 to 72)
 *   a1, a2 = adjacent printed age labels in months
 *   x1, x2 = their measured pixel positions
 */
export const ageToPixelX = (a) => {
  const age = Math.max(0, Math.min(Number(a) || 0, 72));
  for (let i = 0; i < USER_DENVER_TICKS.length - 1; i++) {
    const t1 = USER_DENVER_TICKS[i];
    const t2 = USER_DENVER_TICKS[i + 1];
    if (age <= t2.a) {
      const frac = (age - t1.a) / (t2.a - t1.a);
      return +(t1.x + frac * (t2.x - t1.x)).toFixed(3);
    }
  }
  return DENVER_GRID_X_MAX;
};

/**
 * Maps child's age in months (0-72) to precise continuous horizontal percentage (0-100%)
 * using the calibrated piecewise pixel coordinates.
 */
export const getDenverAgePct = (m) => {
  const x = ageToPixelX(m);
  return +(((x - DENVER_GRID_X_MIN) / DENVER_GRID_WIDTH_PX) * 100).toFixed(4);
};

/**
 * Maps child's age in months (0-72) to exact physical millimeters (0-154.80 mm)
 */
export const getDenverAgeMm = (m) => {
  const x = ageToPixelX(m);
  return +(((x - DENVER_GRID_X_MIN) / DENVER_GRID_WIDTH_PX) * STANDARD_DENVER_CHART_WIDTH_MM).toFixed(2);
};

/**
 * Reverse mapping: Converts chart percentage (0-100%) back into age in months (0-72)
 * using the inverse piecewise linear interpolation.
 */
export const getDenverAgeFromPct = (pct) => {
  const p = Math.max(0, Math.min(Number(pct) || 0, 100));
  const targetX = DENVER_GRID_X_MIN + (p / 100) * DENVER_GRID_WIDTH_PX;
  for (let i = 0; i < USER_DENVER_TICKS.length - 1; i++) {
    const t1 = USER_DENVER_TICKS[i];
    const t2 = USER_DENVER_TICKS[i + 1];
    if (targetX <= t2.x) {
      const frac = (targetX - t1.x) / (t2.x - t1.x);
      return +(t1.a + frac * (t2.a - t1.a)).toFixed(2);
    }
  }
  return 72;
};

/**
 * Calculates exact horizontal scale and bar width metrics for any milestone item:
 * 1. Bar width in months = A_end - A_start (p90 - p25)
 * 2. Bar width in px = x(p90) - x(p25)
 * 3. Bar width in mm = Bar width in months * s (calibrated mm per month scale across continuous intervals)
 * 4. Bar width in % = getDenverAgePct(A_end) - getDenverAgePct(A_start)
 */
export const calculateDenverBarMetrics = (p25, p50, p75, p90) => {
  const startAge = Number(p25) || 0;
  const medianAge = Number(p50) || 0;
  const p75Age = Number(p75) || 0;
  const endAge = Number(p90) || 0;

  const totalSpanMonths = +(endAge - startAge).toFixed(2);
  const whiteSpanMonths = +(p75Age - startAge).toFixed(2);
  const blueSpanMonths = +(endAge - p75Age).toFixed(2);

  const startPx = ageToPixelX(startAge);
  const medianPx = ageToPixelX(medianAge);
  const p75Px = ageToPixelX(p75Age);
  const endPx = ageToPixelX(endAge);

  const totalWidthPx = +(endPx - startPx).toFixed(2);
  const whiteWidthPx = +(p75Px - startPx).toFixed(2);
  const blueWidthPx = +(endPx - p75Px).toFixed(2);

  const startPct = getDenverAgePct(startAge);
  const medianPct = getDenverAgePct(medianAge);
  const p75Pct = getDenverAgePct(p75Age);
  const endPct = getDenverAgePct(endAge);

  const startMm = getDenverAgeMm(startAge);
  const medianMm = getDenverAgeMm(medianAge);
  const p75Mm = getDenverAgeMm(p75Age);
  const endMm = getDenverAgeMm(endAge);

  const totalWidthMm = +(endMm - startMm).toFixed(2);
  const whiteWidthMm = +(p75Mm - startMm).toFixed(2);
  const blueWidthMm = +(endMm - p75Mm).toFixed(2);

  const totalWidthPct = +(endPct - startPct).toFixed(4);
  const whiteWidthPct = +(p75Pct - startPct).toFixed(4);
  const blueWidthPct = +(endPct - p75Pct).toFixed(4);

  const whiteRatio = totalWidthPct > 0 ? +((whiteWidthPct / totalWidthPct) * 100).toFixed(2) : 0;
  const p50TickRatio = whiteWidthPct > 0 ? +(((medianPct - startPct) / whiteWidthPct) * 100).toFixed(2) : 0;

  return {
    startAge,
    medianAge,
    p75Age,
    endAge,
    totalSpanMonths,
    whiteSpanMonths,
    blueSpanMonths,
    startPx,
    medianPx,
    p75Px,
    endPx,
    totalWidthPx,
    whiteWidthPx,
    blueWidthPx,
    totalWidthMm,
    whiteWidthMm,
    blueWidthMm,
    startPct,
    medianPct,
    p75Pct,
    endPct,
    startMm,
    medianMm,
    p75Mm,
    endMm,
    totalWidthPct,
    whiteWidthPct,
    blueWidthPct,
    whiteRatio,
    p50TickRatio
  };
};

const RAW_DENVER_ITEMS = [
  { id: 'ps_25', quest_slno: 1, sector: 'PERSONAL - SOCIAL', name: "PREPARE CEREAL", p25: 38.88, p50: 46.01, p75: 53.14, p90: 61.63, report: true, footnote: null },
  { id: 'ps_24', quest_slno: 2, sector: 'PERSONAL - SOCIAL', name: "BRUSH TEETH, NO HELP", p25: 33.26, p50: 41.98, p75: 50.69, p90: 60.62, report: true, footnote: null },
  { id: 'ps_23', quest_slno: 3, sector: 'PERSONAL - SOCIAL', name: "PLAY BOARD/CARD GAMES", p25: 34.85, p50: 43.2, p75: 51.55, p90: 59.33, report: false, footnote: null },
  { id: 'ps_22', quest_slno: 4, sector: 'PERSONAL - SOCIAL', name: "DRESS, NO HELP", p25: 37.44, p50: 42.48, p75: 47.52, p90: 53.71, report: true, footnote: null },
  { id: 'ps_21', quest_slno: 5, sector: 'PERSONAL - SOCIAL', name: "PUT ON T-SHIRT", p25: 29.23, p50: 32.62, p75: 36, p90: 40.75, report: true, footnote: null },
  { id: 'ps_20', quest_slno: 6, sector: 'PERSONAL - SOCIAL', name: "NAME FRIEND", p25: 27.36, p50: 30.53, p75: 33.7, p90: 37.3, report: true, footnote: null },
  { id: 'ps_19', quest_slno: 7, sector: 'PERSONAL - SOCIAL', name: "WASH & DRY HANDS", p25: 20.14, p50: 22.91, p75: 27.36, p90: 37.15, report: true, footnote: null },
  { id: 'ps_18', quest_slno: 8, sector: 'PERSONAL - SOCIAL', name: "BRUSH TEETH WITH HELP", p25: 21, p50: 23.2, p75: 26.78, p90: 32.4, report: true, footnote: null },
  { id: 'ps_17', quest_slno: 9, sector: 'PERSONAL - SOCIAL', name: "PUT ON CLOTHING", p25: 20.64, p50: 23.02, p75: 26.78, p90: 29.95, report: true, footnote: null },
  { id: 'ps_16', quest_slno: 10, sector: 'PERSONAL - SOCIAL', name: "FEED DOLL", p25: 15.72, p50: 17.18, p75: 19.27, p90: 24.19, report: false, footnote: null },
  { id: 'ps_15', quest_slno: 11, sector: 'PERSONAL - SOCIAL', name: "REMOVE GARMENT", p25: 16.44, p50: 17.81, p75: 20.35, p90: 24.05, report: true, footnote: null },
  { id: 'ps_14', quest_slno: 12, sector: 'PERSONAL - SOCIAL', name: "USE SPOON/FORK", p25: 15.5, p50: 16.55, p75: 17.59, p90: 20.06, report: true, footnote: null },
  { id: 'ps_13', quest_slno: 13, sector: 'PERSONAL - SOCIAL', name: "HELP IN HOUSE", p25: 13.13, p50: 14.46, p75: 15.79, p90: 17.38, report: true, footnote: null },
  { id: 'ps_12', quest_slno: 14, sector: 'PERSONAL - SOCIAL', name: "DRINK FROM CUP", p25: 12.41, p50: 13.85, p75: 15.29, p90: 17.2, report: true, footnote: null },
  { id: 'ps_11', quest_slno: 15, sector: 'PERSONAL - SOCIAL', name: "IMITATE ACTIVITIES", p25: 10.64, p50: 11.54, p75: 12.44, p90: 16.01, report: true, footnote: null },
  { id: 'ps_10', quest_slno: 16, sector: 'PERSONAL - SOCIAL', name: "PLAY BALL WITH EXAMINER", p25: 9.74, p50: 10.84, p75: 11.94, p90: 15.79, report: false, footnote: null },
  { id: 'ps_9', quest_slno: 17, sector: 'PERSONAL - SOCIAL', name: "WAVE BYE-BYE", p25: 7.3, p50: 8.27, p75: 9.24, p90: 14.03, report: true, footnote: null },
  { id: 'ps_8', quest_slno: 18, sector: 'PERSONAL - SOCIAL', name: "INDICATE WANTS", p25: 7.87, p50: 9.46, p75: 11.04, p90: 12.95, report: true, footnote: null },
  { id: 'ps_7', quest_slno: 19, sector: 'PERSONAL - SOCIAL', name: "PLAY PAT-A-CAKE", p25: 7.69, p50: 9.06, p75: 10.43, p90: 11.44, report: true, footnote: null },
  { id: 'ps_6', quest_slno: 20, sector: 'PERSONAL - SOCIAL', name: "FEED SELF", p25: 5.16, p50: 5.56, p75: 5.95, p90: 6.58, report: true, footnote: null },
  { id: 'ps_5', quest_slno: 21, sector: 'PERSONAL - SOCIAL', name: "WORK FOR TOY", p25: 4.15, p50: 4.72, p75: 5.28, p90: 5.88, report: false, footnote: null },
  { id: 'ps_4', quest_slno: 22, sector: 'PERSONAL - SOCIAL', name: "REGARD OWN HAND", p25: 2.04, p50: 2.57, p75: 3.1, p90: 4.08, report: false, footnote: null },
  { id: 'ps_3', quest_slno: 23, sector: 'PERSONAL - SOCIAL', name: "SMILE SPONTANEOUSLY", p25: 0.6, p50: 0.96, p75: 1.32, p90: 2.16, report: false, footnote: null },
  { id: 'ps_2', quest_slno: 24, sector: 'PERSONAL - SOCIAL', name: "SMILE RESPONSIVELY", p25: 0.48, p50: 0.84, p75: 1.2, p90: 2.11, report: true, footnote: null },
  { id: 'ps_1', quest_slno: 25, sector: 'PERSONAL - SOCIAL', name: "REGARD FACE", p25: 0.36, p50: 0.77, p75: 1.18, p90: 1.54, report: false, footnote: null },
  { id: 'fm_29', quest_slno: 26, sector: 'FINE MOTOR - ADAPTIVE', name: "COPY ▢", p25: 56.88, p50: 61.92, p75: 66.96, p90: 72, report: false, footnote: 20 },
  { id: 'fm_28', quest_slno: 27, sector: 'FINE MOTOR - ADAPTIVE', name: "DRAW PERSON 6 PARTS", p25: 51.84, p50: 56.74, p75: 61.63, p90: 72, report: false, footnote: 16 },
  { id: 'fm_27', quest_slno: 28, sector: 'FINE MOTOR - ADAPTIVE', name: "COPY ▢ DEMONSTR.", p25: 51.12, p50: 55.66, p75: 60.19, p90: 66.96, report: false, footnote: 20 },
  { id: 'fm_26', quest_slno: 29, sector: 'FINE MOTOR - ADAPTIVE', name: "PICK LONGER LINE", p25: 38.88, p50: 43.56, p75: 48.24, p90: 65.95, report: false, footnote: 19 },
  { id: 'fm_25', quest_slno: 30, sector: 'FINE MOTOR - ADAPTIVE', name: "COPY +", p25: 38.16, p50: 43.2, p75: 48.24, p90: 63.79, report: false, footnote: 18 },
  { id: 'fm_24', quest_slno: 31, sector: 'FINE MOTOR - ADAPTIVE', name: "DRAW PERSON 3 PTS", p25: 42.48, p50: 46.37, p75: 50.26, p90: 56.88, report: false, footnote: 16 },
  { id: 'fm_23', quest_slno: 32, sector: 'FINE MOTOR - ADAPTIVE', name: "COPY ◯", p25: 36, p50: 40.39, p75: 44.78, p90: 55.01, report: false, footnote: 15 },
  { id: 'fm_22', quest_slno: 33, sector: 'FINE MOTOR - ADAPTIVE', name: "THUMB WIGGLE", p25: 31.68, p50: 35.64, p75: 39.6, p90: 44.21, report: false, footnote: 14 },
  { id: 'fm_21', quest_slno: 34, sector: 'FINE MOTOR - ADAPTIVE', name: "TOWER OF 8 CUBES", p25: 24.48, p50: 28.51, p75: 32.54, p90: 41.9, report: false, footnote: null },
  { id: 'fm_20', quest_slno: 35, sector: 'FINE MOTOR - ADAPTIVE', name: "IMITATE VERTICAL LINE", p25: 27.36, p50: 30.89, p75: 34.42, p90: 38.88, report: false, footnote: null },
  { id: 'fm_19', quest_slno: 36, sector: 'FINE MOTOR - ADAPTIVE', name: "TOWER OF 6 CUBES", p25: 20.06, p50: 22.26, p75: 24.91, p90: 31.54, report: false, footnote: null },
  { id: 'fm_18', quest_slno: 37, sector: 'FINE MOTOR - ADAPTIVE', name: "TOWER OF 4 CUBES", p25: 16.69, p50: 18.84, p75: 22.3, p90: 24.05, report: false, footnote: null },
  { id: 'fm_17', quest_slno: 38, sector: 'FINE MOTOR - ADAPTIVE', name: "TOWER OF 2 CUBES", p25: 13.74, p50: 15.45, p75: 17.16, p90: 20.71, report: false, footnote: null },
  { id: 'fm_16', quest_slno: 39, sector: 'FINE MOTOR - ADAPTIVE', name: "DUMP RAISIN, DEMONSTRATED", p25: 13.09, p50: 14.39, p75: 15.68, p90: 19.7, report: false, footnote: null },
  { id: 'fm_15', quest_slno: 40, sector: 'FINE MOTOR - ADAPTIVE', name: "SCRIBBLES", p25: 12.48, p50: 13.69, p75: 14.89, p90: 16.4, report: false, footnote: null },
  { id: 'fm_14', quest_slno: 41, sector: 'FINE MOTOR - ADAPTIVE', name: "PUT BLOCK IN CUP", p25: 10.03, p50: 11.27, p75: 12.52, p90: 13.81, report: true, footnote: null },
  { id: 'fm_13', quest_slno: 42, sector: 'FINE MOTOR - ADAPTIVE', name: "BANG 2 CUBES HELD IN HANDS", p25: 7.3, p50: 8.68, p75: 10.07, p90: 11.04, report: false, footnote: null },
  { id: 'fm_12', quest_slno: 43, sector: 'FINE MOTOR - ADAPTIVE', name: "THUMB-FINGER GRASP", p25: 7.08, p50: 8.21, p75: 9.35, p90: 10.97, report: false, footnote: null },
  { id: 'fm_11', quest_slno: 44, sector: 'FINE MOTOR - ADAPTIVE', name: "TAKE 2 CUBES", p25: 6.9, p50: 8.12, p75: 9.35, p90: 10.28, report: false, footnote: null },
  { id: 'fm_10', quest_slno: 45, sector: 'FINE MOTOR - ADAPTIVE', name: "PASS CUBE", p25: 5.64, p50: 6.32, p75: 7.19, p90: 9.24, report: false, footnote: null },
  { id: 'fm_9', quest_slno: 46, sector: 'FINE MOTOR - ADAPTIVE', name: "RAKE RAISIN", p25: 5.52, p50: 6.09, p75: 6.9, p90: 7.8, report: false, footnote: null },
  { id: 'fm_8', quest_slno: 47, sector: 'FINE MOTOR - ADAPTIVE', name: "LOOK FOR YARN", p25: 5.4, p50: 5.9, p75: 6.61, p90: 7.4, report: false, footnote: null },
  { id: 'fm_7', quest_slno: 48, sector: 'FINE MOTOR - ADAPTIVE', name: "REACHES", p25: 5.28, p50: 5.81, p75: 6.5, p90: 7.3, report: false, footnote: null },
  { id: 'fm_6', quest_slno: 49, sector: 'FINE MOTOR - ADAPTIVE', name: "REGARD RAISIN", p25: 4.32, p50: 4.74, p75: 5.16, p90: 5.62, report: false, footnote: null },
  { id: 'fm_5', quest_slno: 50, sector: 'FINE MOTOR - ADAPTIVE', name: "FOLLOW 180°", p25: 3.24, p50: 3.85, p75: 4.46, p90: 5.26, report: false, footnote: null },
  { id: 'fm_4', quest_slno: 51, sector: 'FINE MOTOR - ADAPTIVE', name: "HANDS TOGETHER", p25: 2.64, p50: 3.2, p75: 3.77, p90: 4.61, report: false, footnote: null },
  { id: 'fm_3', quest_slno: 52, sector: 'FINE MOTOR - ADAPTIVE', name: "GRASP RATTLE", p25: 2.04, p50: 2.47, p75: 2.9, p90: 4.03, report: false, footnote: null },
  { id: 'fm_2', quest_slno: 53, sector: 'FINE MOTOR - ADAPTIVE', name: "FOLLOW PAST MIDLINE", p25: 2.88, p50: 3.31, p75: 3.74, p90: 3.94, report: false, footnote: null },
  { id: 'fm_1', quest_slno: 54, sector: 'FINE MOTOR - ADAPTIVE', name: "FOLLOW TO MIDLINE", p25: 1.08, p50: 1.52, p75: 1.97, p90: 2.76, report: false, footnote: null },
  { id: 'lang_39', quest_slno: 55, sector: 'LANGUAGE', name: "DEFINE 7 WORDS", p25: 50.69, p50: 55.58, p75: 60.48, p90: 72, report: false, footnote: 25 },
  { id: 'lang_38', quest_slno: 56, sector: 'LANGUAGE', name: "OPPOSITES-2", p25: 48.24, p50: 54.14, p75: 60.05, p90: 68.54, report: false, footnote: 26 },
  { id: 'lang_37', quest_slno: 57, sector: 'LANGUAGE', name: "COUNT 5 BLOCKS", p25: 40.32, p50: 43.49, p75: 46.66, p90: 64.8, report: false, footnote: 23 },
  { id: 'lang_36', quest_slno: 58, sector: 'LANGUAGE', name: "KNOW 3 ADJECTIVES", p25: 38.88, p50: 42.62, p75: 46.37, p90: 64.51, report: false, footnote: 21 },
  { id: 'lang_35', quest_slno: 59, sector: 'LANGUAGE', name: "DEFINE 5 WORDS", p25: 39.6, p50: 44.14, p75: 48.67, p90: 64.08, report: false, footnote: 25 },
  { id: 'lang_34', quest_slno: 60, sector: 'LANGUAGE', name: "NAME 4 COLORS", p25: 36.86, p50: 41.54, p75: 46.22, p90: 57.74, report: false, footnote: null },
  { id: 'lang_33', quest_slno: 61, sector: 'LANGUAGE', name: "UNDERSTAND 4 PREPOSITIONS", p25: 31.68, p50: 36, p75: 40.32, p90: 56.88, report: false, footnote: 24 },
  { id: 'lang_32', quest_slno: 62, sector: 'LANGUAGE', name: "SPEECH ALL UNDERSTANDABLE", p25: 30.24, p50: 34.85, p75: 39.46, p90: 51.41, report: false, footnote: null },
  { id: 'lang_31', quest_slno: 63, sector: 'LANGUAGE', name: "KNOW 4 ACTIONS", p25: 30.24, p50: 34.7, p75: 39.17, p90: 50.54, report: false, footnote: 20 },
  { id: 'lang_30', quest_slno: 64, sector: 'LANGUAGE', name: "USE OF 3 OBJECTS", p25: 32.4, p50: 36.79, p75: 41.18, p90: 49.1, report: false, footnote: 22 },
  { id: 'lang_29', quest_slno: 65, sector: 'LANGUAGE', name: "COUNT 1 BLOCK", p25: 31.68, p50: 36.22, p75: 40.75, p90: 47.38, report: false, footnote: 23 },
  { id: 'lang_28', quest_slno: 66, sector: 'LANGUAGE', name: "USE OF 2 OBJECTS", p25: 29.66, p50: 34.56, p75: 39.46, p90: 45.5, report: false, footnote: 22 },
  { id: 'lang_27', quest_slno: 67, sector: 'LANGUAGE', name: "NAME 1 COLOR", p25: 28.08, p50: 32.26, p75: 36.43, p90: 44.78, report: false, footnote: null },
  { id: 'lang_26', quest_slno: 68, sector: 'LANGUAGE', name: "KNOW 2 ADJECTIVES", p25: 27.36, p50: 31.82, p75: 36.29, p90: 43.2, report: false, footnote: 21 },
  { id: 'lang_25', quest_slno: 69, sector: 'LANGUAGE', name: "KNOW 2 ACTIONS", p25: 25.92, p50: 29.59, p75: 33.26, p90: 38.3, report: false, footnote: 20 },
  { id: 'lang_24', quest_slno: 70, sector: 'LANGUAGE', name: "NAME 4 PICTURES", p25: 25.2, p50: 28.44, p75: 31.68, p90: 35.71, report: false, footnote: 15 },
  { id: 'lang_23', quest_slno: 71, sector: 'LANGUAGE', name: "SPEECH HALF UNDERSTANDABLE", p25: 20.64, p50: 22.73, p75: 25.63, p90: 35.28, report: false, footnote: null },
  { id: 'lang_22', quest_slno: 72, sector: 'LANGUAGE', name: "POINT 4 PICTURES", p25: 18.84, p50: 20.78, p75: 22.73, p90: 30.82, report: false, footnote: 13 },
  { id: 'lang_21', quest_slno: 73, sector: 'LANGUAGE', name: "BODY PARTS - 6", p25: 19.2, p50: 20.96, p75: 22.73, p90: 28.51, report: false, footnote: null },
  { id: 'lang_20', quest_slno: 74, sector: 'LANGUAGE', name: "NAME 1 PICTURE", p25: 18.84, p50: 20.68, p75: 22.51, p90: 27.65, report: false, footnote: null },
  { id: 'lang_19', quest_slno: 75, sector: 'LANGUAGE', name: "COMBINE WORDS", p25: 17.7, p50: 19.24, p75: 21.07, p90: 25.34, report: true, footnote: null },
  { id: 'lang_18', quest_slno: 76, sector: 'LANGUAGE', name: "POINT 2 PICTURES", p25: 16.62, p50: 17.54, p75: 18.91, p90: 23.66, report: false, footnote: 12 },
  { id: 'lang_17', quest_slno: 77, sector: 'LANGUAGE', name: "6 WORDS", p25: 13.92, p50: 14.89, p75: 15.86, p90: 21.5, report: true, footnote: null },
  { id: 'lang_16', quest_slno: 78, sector: 'LANGUAGE', name: "3 WORDS", p25: 12.84, p50: 13.72, p75: 14.6, p90: 17.99, report: true, footnote: null },
  { id: 'lang_15', quest_slno: 79, sector: 'LANGUAGE', name: "2 WORDS", p25: 11.76, p50: 12.53, p75: 13.31, p90: 16.51, report: true, footnote: null },
  { id: 'lang_14', quest_slno: 80, sector: 'LANGUAGE', name: "ONE WORD", p25: 9.24, p50: 10.14, p75: 11.04, p90: 15.11, report: true, footnote: null },
  { id: 'lang_13', quest_slno: 81, sector: 'LANGUAGE', name: "DADA/MAMA SPECIFIC", p25: 6.36, p50: 7.33, p75: 8.3, p90: 13.34, report: true, footnote: null },
  { id: 'lang_12', quest_slno: 82, sector: 'LANGUAGE', name: "JABBERS", p25: 5.76, p50: 6.52, p75: 7.4, p90: 12.12, report: true, footnote: null },
  { id: 'lang_11', quest_slno: 83, sector: 'LANGUAGE', name: "COMBINE SYLLABLES", p25: 5.88, p50: 6.65, p75: 7.48, p90: 10.14, report: false, footnote: null },
  { id: 'lang_10', quest_slno: 84, sector: 'LANGUAGE', name: "DADA/MAMA NON-SPECIFIC", p25: 6, p50: 6.85, p75: 7.69, p90: 9.17, report: true, footnote: null },
  { id: 'lang_9', quest_slno: 85, sector: 'LANGUAGE', name: "IMITATE SPEECH SOUNDS", p25: 4.8, p50: 5.36, p75: 5.93, p90: 8.77, report: true, footnote: null },
  { id: 'lang_8', quest_slno: 86, sector: 'LANGUAGE', name: "SINGLE SYLLABLES", p25: 5.28, p50: 5.83, p75: 6.58, p90: 7.58, report: false, footnote: null },
  { id: 'lang_7', quest_slno: 87, sector: 'LANGUAGE', name: "TURN TO VOICE", p25: 3.72, p50: 4.22, p75: 4.73, p90: 6.68, report: false, footnote: null },
  { id: 'lang_6', quest_slno: 88, sector: 'LANGUAGE', name: "TURN TO RATTLING SOUND", p25: 3.6, p50: 4.14, p75: 4.68, p90: 5.59, report: false, footnote: 17 },
  { id: 'lang_5', quest_slno: 89, sector: 'LANGUAGE', name: "SQUEALS", p25: 1.68, p50: 2.2, p75: 2.71, p90: 4.42, report: true, footnote: null },
  { id: 'lang_4', quest_slno: 90, sector: 'LANGUAGE', name: "LAUGHS", p25: 1.56, p50: 2.03, p75: 2.5, p90: 3.17, report: true, footnote: null },
  { id: 'lang_3', quest_slno: 91, sector: 'LANGUAGE', name: "“OOO”/“AAH”", p25: 0.84, p50: 1.19, p75: 1.54, p90: 2.71, report: true, footnote: null },
  { id: 'lang_2', quest_slno: 92, sector: 'LANGUAGE', name: "VOCALIZES", p25: 0, p50: 0.02, p75: 0.05, p90: 0.74, report: true, footnote: null },
  { id: 'lang_1', quest_slno: 93, sector: 'LANGUAGE', name: "RESPOND TO BELL", p25: 0, p50: 0.02, p75: 0.05, p90: 0.48, report: true, footnote: null },
  { id: 'gm_32', quest_slno: 94, sector: 'GROSS MOTOR', name: "BALANCE EACH FOOT 6 SECONDS", p25: 50.4, p50: 54.5, p75: 58.61, p90: 65.66, report: false, footnote: null },
  { id: 'gm_31', quest_slno: 95, sector: 'GROSS MOTOR', name: "HEEL-TO-TOE WALK", p25: 46.08, p50: 50.18, p75: 54.29, p90: 60.91, report: false, footnote: null },
  { id: 'gm_30', quest_slno: 96, sector: 'GROSS MOTOR', name: "BALANCE EACH FOOT 5 SECS.", p25: 38.88, p50: 42.77, p75: 46.66, p90: 55.87, report: false, footnote: null },
  { id: 'gm_29', quest_slno: 97, sector: 'GROSS MOTOR', name: "BALANCE EACH FOOT 4 SECS.", p25: 40.32, p50: 43.56, p75: 46.8, p90: 51.12, report: false, footnote: null },
  { id: 'gm_28', quest_slno: 98, sector: 'GROSS MOTOR', name: "BALANCE EACH FOOT 3 SECONDS", p25: 35.28, p50: 38.81, p75: 42.34, p90: 47.81, report: false, footnote: null },
  { id: 'gm_27', quest_slno: 99, sector: 'GROSS MOTOR', name: "HOPS", p25: 25.92, p50: 29.74, p75: 33.55, p90: 47.52, report: false, footnote: null },
  { id: 'gm_26', quest_slno: 100, sector: 'GROSS MOTOR', name: "BALANCE EACH FOOT 2 SECONDS", p25: 26.64, p50: 30.17, p75: 33.7, p90: 40.46, report: false, footnote: null },
  { id: 'gm_25', quest_slno: 101, sector: 'GROSS MOTOR', name: "BALANCE EACH FOOT 1 SECOND", p25: 28.8, p50: 31.97, p75: 35.14, p90: 37.58, report: false, footnote: null },
  { id: 'gm_24', quest_slno: 102, sector: 'GROSS MOTOR', name: "BROAD JUMP", p25: 20.28, p50: 22.04, p75: 23.81, p90: 35.28, report: false, footnote: null },
  { id: 'gm_23', quest_slno: 103, sector: 'GROSS MOTOR', name: "THROW BALL OVERHAND", p25: 17.7, p50: 19.16, p75: 20.93, p90: 26.64, report: false, footnote: null },
  { id: 'gm_22', quest_slno: 104, sector: 'GROSS MOTOR', name: "JUMP UP", p25: 16.8, p50: 17.68, p75: 19.13, p90: 23.16, report: false, footnote: null },
  { id: 'gm_21', quest_slno: 105, sector: 'GROSS MOTOR', name: "KICK BALL FORWARD", p25: 16.08, p50: 16.96, p75: 17.84, p90: 21.72, report: false, footnote: null },
  { id: 'gm_20', quest_slno: 106, sector: 'GROSS MOTOR', name: "WALK UP STEPS", p25: 13.56, p50: 14.39, p75: 15.22, p90: 16.69, report: true, footnote: null },
  { id: 'gm_19', quest_slno: 107, sector: 'GROSS MOTOR', name: "RUNS", p25: 11.94, p50: 12.77, p75: 13.6, p90: 16.69, report: false, footnote: null },
  { id: 'gm_18', quest_slno: 108, sector: 'GROSS MOTOR', name: "WALK BACKWARDS", p25: 11.76, p50: 12.59, p75: 13.42, p90: 14.93, report: true, footnote: null },
  { id: 'gm_17', quest_slno: 109, sector: 'GROSS MOTOR', name: "WALK WELL", p25: 10.86, p50: 11.69, p75: 12.52, p90: 14.68, report: false, footnote: null },
  { id: 'gm_16', quest_slno: 110, sector: 'GROSS MOTOR', name: "STOOP AND RECOVER", p25: 10.86, p50: 11.69, p75: 12.52, p90: 13.7, report: false, footnote: null },
  { id: 'gm_15', quest_slno: 111, sector: 'GROSS MOTOR', name: "STAND ALONE", p25: 7.44, p50: 8.27, p75: 9.1, p90: 10.03, report: true, footnote: null },
  { id: 'gm_14', quest_slno: 112, sector: 'GROSS MOTOR', name: "STAND-2 SECS.", p25: 7.44, p50: 8.27, p75: 9.1, p90: 9.96, report: false, footnote: null },
  { id: 'gm_13', quest_slno: 113, sector: 'GROSS MOTOR', name: "GET TO SITTING", p25: 7.26, p50: 8.12, p75: 8.99, p90: 9.74, report: false, footnote: null },
  { id: 'gm_12', quest_slno: 114, sector: 'GROSS MOTOR', name: "PULL TO STAND", p25: 6, p50: 6.88, p75: 7.76, p90: 9.67, report: false, footnote: null },
  { id: 'gm_11', quest_slno: 115, sector: 'GROSS MOTOR', name: "STAND-HOLDING ON", p25: 6, p50: 6.9, p75: 7.8, p90: 8.59, report: true, footnote: null },
  { id: 'gm_10', quest_slno: 116, sector: 'GROSS MOTOR', name: "SIT-NO SUPPORT", p25: 5.04, p50: 5.62, p75: 6.29, p90: 6.86, report: false, footnote: null },
  { id: 'gm_9', quest_slno: 117, sector: 'GROSS MOTOR', name: "PULL TO SIT - NO HEAD-LAG", p25: 2.88, p50: 3.46, p75: 4.03, p90: 6.86, report: false, footnote: null },
  { id: 'gm_8', quest_slno: 118, sector: 'GROSS MOTOR', name: "ROLL OVER", p25: 3, p50: 3.54, p75: 4.08, p90: 6.18, report: true, footnote: null },
  { id: 'gm_7', quest_slno: 119, sector: 'GROSS MOTOR', name: "CHEST UP-ARM SUPPORT", p25: 2.88, p50: 3.42, p75: 3.96, p90: 5.4, report: false, footnote: null },
  { id: 'gm_6', quest_slno: 120, sector: 'GROSS MOTOR', name: "BEAR WEIGHT ON LEGS", p25: 2.88, p50: 3.42, p75: 3.96, p90: 4.68, report: false, footnote: null },
  { id: 'gm_5', quest_slno: 121, sector: 'GROSS MOTOR', name: "SIT-HEAD STEADY", p25: 2.52, p50: 3.01, p75: 3.5, p90: 4.46, report: false, footnote: null },
  { id: 'gm_4', quest_slno: 122, sector: 'GROSS MOTOR', name: "HEAD UP 90°", p25: 1.92, p50: 2.41, p75: 2.9, p90: 3.7, report: false, footnote: null },
  { id: 'gm_3', quest_slno: 123, sector: 'GROSS MOTOR', name: "HEAD UP 45°", p25: 0.96, p50: 1.37, p75: 1.78, p90: 3.62, report: false, footnote: null },
  { id: 'gm_2', quest_slno: 124, sector: 'GROSS MOTOR', name: "LIFT HEAD", p25: 0, p50: 0.8, p75: 1.6, p90: 2.7, report: true, footnote: null },
  { id: 'gm_1', quest_slno: 125, sector: 'GROSS MOTOR', name: "EQUAL MOVEMENTS", p25: 0, p50: 0.2, p75: 0.45, p90: 0.7, report: false, footnote: null }
];

// Official Vertical Level Coordinates (Y in cm from bottom axis, 0.0 to 22.8 cm)
// Calibrated precisely to the 1 to 20 cm ruler scale marked in the Denver II reference sheet:
export const MILESTONE_Y_CM = {
  // Sector 1: PERSONAL - SOCIAL (25 items, Top band: Level 11.7 to 21.3)
  ps_25: 21.3,
  ps_24: 20.9,
  ps_23: 20.5,
  ps_22: 20.1,
  ps_21: 19.7,
  ps_20: 19.3,
  ps_19: 18.9,
  ps_18: 18.5,
  ps_17: 18.1,
  ps_16: 17.7,
  ps_15: 17.3,
  ps_14: 16.9,
  ps_13: 16.5,
  ps_12: 16.1,
  ps_11: 15.7,
  ps_10: 15.3,
  ps_9: 14.9,
  ps_8: 14.5,
  ps_7: 14.1,
  ps_6: 13.7,
  ps_5: 13.3,
  ps_4: 12.9,
  ps_3: 12.5,
  ps_2: 12.1,
  ps_1: 11.7,

  // Sector 2: FINE MOTOR - ADAPTIVE (29 items, Upper-middle band: Level 8.0 to 19.2)
  fm_29: 19.2,
  fm_28: 18.8,
  fm_27: 18.4,
  fm_26: 18.0,
  fm_25: 17.6,
  fm_24: 17.2,
  fm_23: 16.8,
  fm_22: 16.4,
  fm_21: 16.0,
  fm_20: 15.6,
  fm_19: 15.2,
  fm_18: 14.8,
  fm_17: 14.4,
  fm_16: 14.0,
  fm_15: 13.6,
  fm_14: 13.2,
  fm_13: 12.8,
  fm_12: 12.4,
  fm_11: 12.0,
  fm_10: 11.6,
  fm_9: 11.2,
  fm_8: 10.8,
  fm_7: 10.4,
  fm_6: 10.0,
  fm_5: 9.6,
  fm_4: 9.2,
  fm_3: 8.8,
  fm_2: 8.4,
  fm_1: 8.0,

  // Sector 3: LANGUAGE (39 items, Lower-middle band: Level 3.7 to 16.7)
  lang_39: 16.7,
  lang_38: 16.3,
  lang_37: 15.9,
  lang_36: 15.5,
  lang_35: 15.1,
  lang_34: 14.7,
  lang_33: 14.3,
  lang_32: 13.9,
  lang_31: 13.5,
  lang_30: 13.1,
  lang_29: 12.7,
  lang_28: 12.3,
  lang_27: 11.9,
  lang_26: 11.5,
  lang_25: 11.1,
  lang_24: 10.7,
  lang_23: 10.3,
  lang_22: 10.0,
  lang_21: 9.7,
  lang_20: 9.4,
  lang_19: 9.1,
  lang_18: 8.8,
  lang_17: 8.5,
  lang_16: 8.2,
  lang_15: 7.9,
  lang_14: 7.6,
  lang_13: 7.3,
  lang_12: 7.0,
  lang_11: 6.7,
  lang_10: 6.4,
  lang_9: 6.1,
  lang_8: 5.8,
  lang_7: 5.5,
  lang_6: 5.2,
  lang_5: 4.9,
  lang_4: 4.6,
  lang_3: 4.3,
  lang_2: 4.0,
  lang_1: 3.7,

  // Sector 4: GROSS MOTOR (32 items, Bottom band & sweeping above Test Behavior: Level 0.4 to 12.2)
  gm_32: 12.2,
  gm_31: 11.8,
  gm_30: 11.4,
  gm_29: 11.0,
  gm_28: 10.6,
  gm_27: 10.2,
  gm_26: 9.8,
  gm_25: 9.4,
  gm_24: 9.0,
  gm_23: 8.6,
  gm_22: 8.2,
  gm_21: 7.8,
  gm_20: 7.4,
  gm_19: 7.1,
  gm_18: 6.8,
  gm_17: 6.4,
  gm_16: 6.0,
  gm_15: 5.6,
  gm_14: 5.2,
  gm_13: 4.8,
  gm_12: 4.4,
  gm_11: 4.0,
  gm_10: 3.6,
  gm_9: 3.2,
  gm_8: 2.8,
  gm_7: 2.4,
  gm_6: 2.0,
  gm_5: 1.6,
  gm_4: 1.3,
  gm_3: 1.0,
  gm_2: 0.7,
  gm_1: 0.4
};

const sectorCounters = {
  'PERSONAL - SOCIAL': 0,
  'FINE MOTOR - ADAPTIVE': 0,
  'LANGUAGE': 0,
  'GROSS MOTOR': 0
};

export const DENVER_ITEMS = RAW_DENVER_ITEMS.map(item => {
  const indexInSector = sectorCounters[item.sector]++;
  const row = ROW_OFFSETS[item.sector] + indexInSector;
  const metrics = calculateDenverBarMetrics(item.p25, item.p50, item.p75, item.p90);
  const yCm = MILESTONE_Y_CM[item.id] !== undefined ? MILESTONE_Y_CM[item.id] : +(STANDARD_DENVER_HEIGHT_CM - (row * 0.35 + 1.0)).toFixed(2);
  const topPct = +(((STANDARD_DENVER_HEIGHT_CM - yCm) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(4);
  const topPx = +(((STANDARD_DENVER_HEIGHT_CM - yCm) / STANDARD_DENVER_HEIGHT_CM) * STANDARD_DENVER_CANVAS_HEIGHT_PX).toFixed(1);
  const barHeightMm = 2.8;
  const barHeightPct = +((barHeightMm / STANDARD_DENVER_CHART_HEIGHT_MM) * 100).toFixed(4);
  const barHeightPx = 11;

  return {
    ...item,
    row,
    yCm,
    yMm: +(yCm * 10).toFixed(1),
    normalizedY: +(yCm / STANDARD_DENVER_HEIGHT_CM).toFixed(4),
    topPct,
    topPx,
    barHeightMm,
    barHeightPct,
    barHeight: barHeightPx,
    whiteSpan: metrics.whiteSpanMonths,
    blueSpan: metrics.blueSpanMonths,
    totalSpan: metrics.totalSpanMonths,
    startPx: metrics.startPx,
    medianPx: metrics.medianPx,
    p75Px: metrics.p75Px,
    endPx: metrics.endPx,
    widthPx: metrics.totalWidthPx,
    whiteWidthPx: metrics.whiteWidthPx,
    blueWidthPx: metrics.blueWidthPx,
    p25Pct: metrics.startPct,
    p50Pct: metrics.medianPct,
    p75Pct: metrics.p75Pct,
    p90Pct: metrics.endPct,
    startMm: metrics.startMm,
    medianMm: metrics.medianMm,
    p75Mm: metrics.p75Mm,
    endMm: metrics.endMm,
    totalWidthPct: metrics.totalWidthPct,
    whiteWidthPct: metrics.whiteWidthPct,
    blueWidthPct: metrics.blueWidthPct,
    widthMm: metrics.totalWidthMm,
    whiteWidthMm: metrics.whiteWidthMm,
    blueWidthMm: metrics.blueWidthMm,
    whiteRatio: metrics.whiteRatio,
    p50TickRatio: metrics.p50TickRatio
  };
});

export const SECTORS_CONFIG = [
  {
    key: 'personal_social',
    title: 'PERSONAL - SOCIAL',
    items: DENVER_ITEMS.filter(item => item.sector === 'PERSONAL - SOCIAL'),
    pctBadge: '86%',
    startRow: 0,
    endRow: 24,
    labelStartRow: 15,
    labelEndRow: 24,
    startCm: 12.2,
    endCm: 15.5,
    topPct: +(((STANDARD_DENVER_HEIGHT_CM - 15.5) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(2),
    heightPct: +(((15.5 - 12.2) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(2)
  },
  {
    key: 'fine_motor',
    title: 'FINE MOTOR - ADAPTIVE',
    items: DENVER_ITEMS.filter(item => item.sector === 'FINE MOTOR - ADAPTIVE'),
    pctBadge: '88%',
    startRow: 5,
    endRow: 33,
    labelStartRow: 25,
    labelEndRow: 33,
    startCm: 8.0,
    endCm: 12.0,
    topPct: +(((STANDARD_DENVER_HEIGHT_CM - 12.0) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(2),
    heightPct: +(((12.0 - 8.0) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(2)
  },
  {
    key: 'language',
    title: 'LANGUAGE',
    items: DENVER_ITEMS.filter(item => item.sector === 'LANGUAGE'),
    pctBadge: null,
    startRow: 13,
    endRow: 51,
    labelStartRow: 34,
    labelEndRow: 51,
    startCm: 3.7,
    endCm: 7.7,
    topPct: +(((STANDARD_DENVER_HEIGHT_CM - 7.7) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(2),
    heightPct: +(((7.7 - 3.7) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(2)
  },
  {
    key: 'gross_motor',
    title: 'GROSS MOTOR',
    items: DENVER_ITEMS.filter(item => item.sector === 'GROSS MOTOR'),
    pctBadge: null,
    startRow: 29,
    endRow: 60,
    labelStartRow: 52,
    labelEndRow: 60,
    startCm: 0.5,
    endCm: 3.5,
    topPct: +(((STANDARD_DENVER_HEIGHT_CM - 3.5) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(2),
    heightPct: +(((3.5 - 0.5) / STANDARD_DENVER_HEIGHT_CM) * 100).toFixed(2)
  }
];

/**
 * Standard Denver II Clinical Scoring Rules:
 * - DELAY: child fails (F) or refuses (R) an item that is completely to the left of the age line (i.e. p90 < ageMonths)
 * - CAUTION: child fails (F) or refuses (R) an item where the age line intersects the 75%-90% shaded blue area (i.e. p75 <= ageMonths <= p90)
 * - NORMAL: No delays and maximum of 1 caution
 * - SUSPECT: 2 or more delays, or 1 delay with 2 or more cautions
 * - QUESTIONABLE: 1 delay, or 2 or more cautions, or 2 or more refusals
 * - UNTESTABLE: Refusal on an item completely to the left of the age line, or on 2+ items intersected by the age line in the 75-90% area
 */
export const calculateDenverScore = (scores = {}, items = DENVER_ITEMS, ageMonths = 24) => {
  const age = Number(ageMonths) || 0;
  const lineMm = getDenverAgeLineMm(age);
  let delays = 0;
  let cautions = 0;
  let refusals = 0;
  let passes = 0;
  let totalAssessed = 0;

  const domainResults = {
    gross_motor: {
      key: 'gross_motor',
      title: 'Gross Motor',
      sector: 'GROSS MOTOR',
      result: 'Normal',
      color: 'success',
      badgeBg: '#10B981',
      badgeBorder: '#059669',
      whiteIntersected: 0,
      blueIntersected: 0,
      whiteItems: [],
      blueItems: [],
      passes: 0,
      cautions: 0,
      delays: 0,
      refusals: 0,
      totalAssessed: 0
    },
    language: {
      key: 'language',
      title: 'Language',
      sector: 'LANGUAGE',
      result: 'Normal',
      color: 'success',
      badgeBg: '#10B981',
      badgeBorder: '#059669',
      whiteIntersected: 0,
      blueIntersected: 0,
      whiteItems: [],
      blueItems: [],
      passes: 0,
      cautions: 0,
      delays: 0,
      refusals: 0,
      totalAssessed: 0
    },
    fine_motor: {
      key: 'fine_motor',
      title: 'Fine Motor-Adaptive',
      sector: 'FINE MOTOR - ADAPTIVE',
      result: 'Normal',
      color: 'success',
      badgeBg: '#10B981',
      badgeBorder: '#059669',
      whiteIntersected: 0,
      blueIntersected: 0,
      whiteItems: [],
      blueItems: [],
      passes: 0,
      cautions: 0,
      delays: 0,
      refusals: 0,
      totalAssessed: 0
    },
    personal_social: {
      key: 'personal_social',
      title: 'Personal-Social',
      sector: 'PERSONAL - SOCIAL',
      result: 'Normal',
      color: 'success',
      badgeBg: '#10B981',
      badgeBorder: '#059669',
      whiteIntersected: 0,
      blueIntersected: 0,
      whiteItems: [],
      blueItems: [],
      passes: 0,
      cautions: 0,
      delays: 0,
      refusals: 0,
      totalAssessed: 0
    }
  };

  const sectorCounts = {
    'PERSONAL - SOCIAL': { pass: 0, fail: 0, refuse: 0, delays: 0, cautions: 0 },
    'FINE MOTOR - ADAPTIVE': { pass: 0, fail: 0, refuse: 0, delays: 0, cautions: 0 },
    'LANGUAGE': { pass: 0, fail: 0, refuse: 0, delays: 0, cautions: 0 },
    'GROSS MOTOR': { pass: 0, fail: 0, refuse: 0, delays: 0, cautions: 0 }
  };

  const domainConfigs = [
    { key: 'gross_motor', prefix: 'gm_', sector: 'GROSS MOTOR', data: GROSS_MOTOR_EXCEL_DATA },
    { key: 'language', prefix: 'lang_', sector: 'LANGUAGE', data: LANGUAGE_EXCEL_DATA },
    { key: 'fine_motor', prefix: 'fm_', sector: 'FINE MOTOR - ADAPTIVE', data: FINE_MOTOR_EXCEL_DATA },
    { key: 'personal_social', prefix: 'ps_', sector: 'PERSONAL - SOCIAL', data: PERSONAL_SOCIAL_EXCEL_DATA }
  ];

  domainConfigs.forEach(cfg => {
    const dom = domainResults[cfg.key];
    const secStats = sectorCounts[cfg.sector];

    cfg.data.forEach(item => {
      const isVocalizes = item.name === 'VOCALIZES';
      let wStart, wEnd, bStart, bEnd;
      if (isVocalizes) {
        bStart = item.startXAxisMm;
        bEnd = item.startXAxisMm + item.blueWidthMm;
        wStart = bEnd;
        wEnd = bEnd + item.whiteWidthMm;
      } else {
        wStart = item.startXAxisMm;
        wEnd = item.startXAxisMm + item.whiteWidthMm;
        bStart = wEnd;
        bEnd = item.startXAxisMm + item.fullWidthMm;
      }
      const barEnd = item.startXAxisMm + item.fullWidthMm;

      // Track Age Line intersection through White vs Blue sections
      if (age > 0) {
        if (item.whiteWidthMm > 0 && lineMm >= wStart && lineMm < wEnd) {
          dom.whiteIntersected++;
          dom.whiteItems.push(item.name);
        } else if (item.blueWidthMm > 0 && lineMm >= bStart && lineMm < bEnd) {
          dom.blueIntersected++;
          dom.blueItems.push(item.name);
        }
      }

      const itemId = cfg.prefix + item.subSlno;
      const sc = scores ? scores[itemId] : undefined;
      if (!sc || sc === 'NO' || sc === 'N/O') return;

      totalAssessed++;
      dom.totalAssessed++;

      if (sc === 'P') {
        passes++;
        secStats.pass++;
        dom.passes++;
      } else if (sc === 'F') {
        secStats.fail++;
        if (lineMm >= barEnd) {
          delays++;
          secStats.delays++;
          dom.delays++;
        } else if (lineMm >= bStart && lineMm < bEnd) {
          cautions++;
          secStats.cautions++;
          dom.cautions++;
        }
      } else if (sc === 'R') {
        refusals++;
        secStats.refuse++;
        dom.refusals++;
        if (lineMm >= barEnd) {
          delays++;
          secStats.delays++;
          dom.delays++;
        } else if (lineMm >= bStart && lineMm < bEnd) {
          cautions++;
          secStats.cautions++;
          dom.cautions++;
        }
      }
    });
  });

  // Evaluate individual result for each of the 4 developmental domains according to priority rules:
  // 1. Suspect: If the line passes through > 1 Blue section, or if there is any delay on a crossed milestone
  // 2. Caution: If within a domain, 1 milestone passes through Blue (e.g. 2 White + 1 Blue, or 1 White + 1 Blue), or if cautions >= 1
  // 3. Normal: When the line passes through White section only (0 Blue sections) and no delays/cautions
  Object.values(domainResults).forEach(dom => {
    if (dom.blueIntersected > 1 || dom.delays >= 1) {
      dom.result = 'Suspect';
      dom.color = 'danger';
      dom.badgeBg = '#EF4444';
      dom.badgeBorder = '#DC2626';
    } else if (dom.blueIntersected === 1 || dom.cautions >= 1) {
      dom.result = 'Caution';
      dom.color = 'primary';
      dom.badgeBg = '#0284C7';
      dom.badgeBorder = '#0369A1';
    } else {
      dom.result = 'Normal';
      dom.color = 'success';
      dom.badgeBg = '#10B981';
      dom.badgeBorder = '#059669';
    }
  });

  // Final overall screening classification determined by priority rules
  let classification = 'Normal Development';
  let badgeColor = 'success';

  const anySuspect = Object.values(domainResults).some(d => d.result === 'Suspect');
  const anyCaution = Object.values(domainResults).some(d => d.result === 'Caution');

  if (anySuspect) {
    classification = 'Suspect (Developmental Delay Detected)';
    badgeColor = 'danger';
  } else if (anyCaution) {
    classification = 'Caution / Questionable';
    badgeColor = 'primary';
  } else if (totalAssessed === 0 && age <= 0) {
    classification = 'Not Assessed';
    badgeColor = 'neutral';
  }

  return {
    passes,
    delays,
    cautions,
    refusals,
    totalAssessed,
    classification,
    badgeColor,
    sectorCounts,
    domainResults: [
      domainResults.gross_motor,
      domainResults.language,
      domainResults.fine_motor,
      domainResults.personal_social
    ]
  };
};

/**
 * Determines whether a Denver II milestone is applicable for auto-selection at a given Age Line position.
 * All milestones through which the age line passes or touches, including all preceding milestones
 * (e.g., from Month 14 down to Month 1 when the Age Line is set to 15), are selected (start <= age).
 * Milestones that the age line does not reach/touch (start > age) remain unselected.
 */
export const isDenverMilestoneApplicableForAge = (item, ageMonths) => {
  const ageNum = Number(ageMonths);
  if (!ageNum || isNaN(ageNum) || ageNum <= 0) return false;
  const lineMm = getDenverAgeLineMm(ageNum);
  if (item && item.startXAxisMm !== undefined) {
    return item.startXAxisMm <= lineMm;
  }
  const start = Number(item?.p25 ?? item?.startAge ?? 0);
  return start <= ageNum;
};

/**
 * Automatically marks all Denver II milestones through which the Age line passes or touches
 * (including all preceding milestones from earlier months) as Normal ('P') by default.
 * All milestones that the Age line does not touch remain unselected.
 * Any explicit clinician ratings ('F' or 'R') are preserved.
 */
export const selectDenverMilestonesForAge = (ageVal, existingScores = {}) => {
  const ageNum = Number(ageVal);
  if (!ageNum || isNaN(ageNum) || ageNum <= 0) {
    const cleared = {};
    Object.keys(existingScores).forEach(k => {
      if (existingScores[k] === 'F' || existingScores[k] === 'R') {
        cleared[k] = existingScores[k];
      }
    });
    return cleared;
  }

  const lineMm = getDenverAgeLineMm(ageNum);
  const newScores = { ...existingScores };

  const checkDataset = (dataset, prefix) => {
    dataset.forEach(it => {
      const id = prefix + it.subSlno;
      const isPassedThrough = it.startXAxisMm <= lineMm;
      if (isPassedThrough) {
        if (newScores[id] !== 'F' && newScores[id] !== 'R') {
          newScores[id] = 'P';
        }
      } else {
        if (newScores[id] === 'P') {
          delete newScores[id];
        }
      }
    });
  };

  checkDataset(GROSS_MOTOR_EXCEL_DATA, 'gm_');
  checkDataset(LANGUAGE_EXCEL_DATA, 'lang_');
  checkDataset(FINE_MOTOR_EXCEL_DATA, 'fm_');
  checkDataset(PERSONAL_SOCIAL_EXCEL_DATA, 'ps_');

  DENVER_ITEMS.forEach(item => {
    const isPassedThrough = isDenverMilestoneApplicableForAge(item, ageNum);
    if (isPassedThrough) {
      if (newScores[item.id] !== 'F' && newScores[item.id] !== 'R') {
        newScores[item.id] = 'P';
      }
    } else {
      if (newScores[item.id] === 'P') {
        delete newScores[item.id];
      }
    }
  });

  return newScores;
};
