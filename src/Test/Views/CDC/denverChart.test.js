import {
  DENVER_ITEMS,
  SECTORS_CONFIG,
  DENVER_AXIS_TICKS,
  TOTAL_CHART_ROWS,
  calculateDenverScore,
  isDenverMilestoneApplicableForAge,
  selectDenverMilestonesForAge
} from '../../../Views/CDC/StandardizedScales/denverData';
import {
  ageToX,
  calculateItemBarCoordinates
} from '../../../Views/CDC/StandardizedScales/DenverChartComponents';

describe('Denver II Chart Axis & Coordinate Transformations', () => {
  test('X-axis piecewise scaling converts age milestones accurately using calibrated pixel math', () => {
    // 0 months (left border, x=113) must be at 0%
    expect(ageToX(0)).toBe(0);

    // 24 months (x=957) across 1270px active width: (957 - 113) / 1270 * 100 = 66.4567%
    expect(ageToX(24)).toBeCloseTo(66.4567, 2);

    // 72 months (6 years, right border, x=1383) must be at exactly 100%
    expect(ageToX(72)).toBe(100);

    // Calibrated major printed age ticks
    expect(ageToX(2)).toBeCloseTo(8.4252, 2);   // (220 - 113) / 1270 * 100
    expect(ageToX(4)).toBeCloseTo(16.7717, 2);  // (326 - 113) / 1270 * 100
    expect(ageToX(6)).toBeCloseTo(25.1969, 2);  // (433 - 113) / 1270 * 100
    expect(ageToX(9)).toBeCloseTo(33.3858, 2);  // (537 - 113) / 1270 * 100
    expect(ageToX(12)).toBeCloseTo(41.7323, 2); // (643 - 113) / 1270 * 100
    expect(ageToX(15)).toBeCloseTo(50.0787, 2); // (749 - 113) / 1270 * 100
    expect(ageToX(18)).toBeCloseTo(58.4252, 2); // (855 - 113) / 1270 * 100
    expect(ageToX(36)).toBeCloseTo(74.8819, 2); // (1064 - 113) / 1270 * 100
    expect(ageToX(48)).toBeCloseTo(83.2283, 2); // (1170 - 113) / 1270 * 100
    expect(ageToX(60)).toBeCloseTo(91.8110, 2); // (1279 - 113) / 1270 * 100

    // Piecewise linear interpolation between adjacent ticks: 3m (midway between 2m & 4m)
    // x(3) = 220 + 0.5 * (326 - 220) = 273px -> pct = (273 - 113) / 1270 * 100 = 12.5984%
    expect(ageToX(3)).toBeCloseTo(12.5984, 2);
  });

  test('All 125 Denver II items are present with valid geometry', () => {
    expect(DENVER_ITEMS.length).toBe(125);
    expect(TOTAL_CHART_ROWS).toBe(61);

    DENVER_ITEMS.forEach(item => {
      expect(item.row).toBeGreaterThanOrEqual(0);
      expect(item.row).toBeLessThan(TOTAL_CHART_ROWS);
      expect(item.p25).toBeLessThan(item.p90);
      expect(item.p50).toBeGreaterThanOrEqual(item.p25);
      expect(item.p50).toBeLessThanOrEqual(item.p90);

      const coords = calculateItemBarCoordinates(item);
      expect(coords.left).toBeGreaterThanOrEqual(0);
      expect(coords.right).toBeLessThanOrEqual(100);
      expect(coords.width).toBeGreaterThan(0);
      expect(coords.whiteRatio).toBeGreaterThan(0);
      expect(coords.whiteRatio).toBeLessThanOrEqual(100);
    });
  });

  test('Axis ticks cover major and minor intervals from 0m to 6y', () => {
    expect(DENVER_AXIS_TICKS.length).toBe(41);
    const months = DENVER_AXIS_TICKS.map(t => t.month);
    expect(months).toContain(2);
    expect(months).toContain(4);
    expect(months).toContain(6);
    expect(months).toContain(9);
    expect(months).toContain(12);
    expect(months).toContain(15);
    expect(months).toContain(18);
    expect(months).toContain(24);
    expect(months).toContain(36);
    expect(months).toContain(48);
    expect(months).toContain(60);
    expect(months).toContain(72);
  });

  test('Four developmental categories are configured with correct vertical order', () => {
    expect(SECTORS_CONFIG.length).toBe(4);
    expect(SECTORS_CONFIG[0].key).toBe('personal_social');
    expect(SECTORS_CONFIG[1].key).toBe('fine_motor');
    expect(SECTORS_CONFIG[2].key).toBe('language');
    expect(SECTORS_CONFIG[3].key).toBe('gross_motor');
  });

  test('Gross Motor Excel dataset contains all 32 milestones with exact measurements', () => {
    const { GROSS_MOTOR_EXCEL_DATA } = require('../../../Views/CDC/StandardizedScales/GrossMotorChart');
    expect(GROSS_MOTOR_EXCEL_DATA.length).toBe(32);

    // Verify Milestone #1
    expect(GROSS_MOTOR_EXCEL_DATA[0].name).toBe('EQUAL MOVEMENTS');
    expect(GROSS_MOTOR_EXCEL_DATA[0].fullHeightMm).toBe(5);
    expect(GROSS_MOTOR_EXCEL_DATA[0].fullWidthMm).toBe(3);
    expect(GROSS_MOTOR_EXCEL_DATA[0].blueWidthMm).toBe(3);
    expect(GROSS_MOTOR_EXCEL_DATA[0].whiteWidthMm).toBe(0);
    expect(GROSS_MOTOR_EXCEL_DATA[0].startXAxisMm).toBe(0);

    // Verify Milestone #2 (LIFT HEAD) - Blue is initial, White is second
    expect(GROSS_MOTOR_EXCEL_DATA[1].name).toBe('LIFT HEAD');
    expect(GROSS_MOTOR_EXCEL_DATA[1].fullHeightMm).toBe(5);
    expect(GROSS_MOTOR_EXCEL_DATA[1].blueWidthMm).toBe(3.2);
    expect(GROSS_MOTOR_EXCEL_DATA[1].whiteWidthMm).toBe(7);
    expect(GROSS_MOTOR_EXCEL_DATA[1].startXAxisMm).toBe(0);

    // Verify Milestone #4 (HEAD UP 90°)
    expect(GROSS_MOTOR_EXCEL_DATA[3].name).toBe('HEAD UP 90°');
    expect(GROSS_MOTOR_EXCEL_DATA[3].startXAxisMm).toBe(9);
    expect(GROSS_MOTOR_EXCEL_DATA[3].fullHeightMm).toBe(3);

    // Verify Milestone #10 (SIT-NO SUPPORT)
    expect(GROSS_MOTOR_EXCEL_DATA[9].name).toBe('SIT-NO SUPPORT');
    expect(GROSS_MOTOR_EXCEL_DATA[9].startXAxisMm).toBe(34);
    expect(GROSS_MOTOR_EXCEL_DATA[9].fullHeightMm).toBe(5);

    // Verify Milestone #32 (BALANCE EACH FOOT 6 SECONDS)
    expect(GROSS_MOTOR_EXCEL_DATA[31].name).toBe('BALANCE EACH FOOT 6 SECONDS');
    expect(GROSS_MOTOR_EXCEL_DATA[31].startXAxisMm).toBe(127);
    expect(GROSS_MOTOR_EXCEL_DATA[31].fullWidthMm).toBe(22);
    expect(GROSS_MOTOR_EXCEL_DATA[31].blueWidthMm).toBe(8);
    expect(GROSS_MOTOR_EXCEL_DATA[31].whiteWidthMm).toBe(14);
    expect(GROSS_MOTOR_EXCEL_DATA[31].fullHeightMm).toBe(3);

    // Total cumulative height must equal exactly 115 mm
    const totalHeightMm = GROSS_MOTOR_EXCEL_DATA.reduce((sum, item) => sum + item.fullHeightMm, 0);
    expect(totalHeightMm).toBe(115);
  });

  test('Language Excel dataset contains all 39 milestones with exact measurements', () => {
    const { LANGUAGE_EXCEL_DATA } = require('../../../Views/CDC/StandardizedScales/GrossMotorChart');
    expect(LANGUAGE_EXCEL_DATA.length).toBe(39);

    // Verify Milestone #1 (RESPOND TO BELL) - starts at 0
    expect(LANGUAGE_EXCEL_DATA[0].name).toBe('RESPOND TO BELL');
    expect(LANGUAGE_EXCEL_DATA[0].fullHeightMm).toBe(3);
    expect(LANGUAGE_EXCEL_DATA[0].fullWidthMm).toBe(3);
    expect(LANGUAGE_EXCEL_DATA[0].whiteWidthMm).toBe(0);
    expect(LANGUAGE_EXCEL_DATA[0].blueWidthMm).toBe(3);
    expect(LANGUAGE_EXCEL_DATA[0].startXAxisMm).toBe(0);

    // Verify Milestone #2 (VOCALIZES) - starts at 0
    expect(LANGUAGE_EXCEL_DATA[1].name).toBe('VOCALIZES');
    expect(LANGUAGE_EXCEL_DATA[1].fullHeightMm).toBe(3);
    expect(LANGUAGE_EXCEL_DATA[1].fullWidthMm).toBe(15);
    expect(LANGUAGE_EXCEL_DATA[1].whiteWidthMm).toBe(10);
    expect(LANGUAGE_EXCEL_DATA[1].blueWidthMm).toBe(5);
    expect(LANGUAGE_EXCEL_DATA[1].startXAxisMm).toBe(0);

    // Verify Milestone #10 (DADA/MAMA NON-SPECIFIC)
    expect(LANGUAGE_EXCEL_DATA[9].name).toBe('DADA/MAMA NON-SPECIFIC');
    expect(LANGUAGE_EXCEL_DATA[9].fullHeightMm).toBe(4);
    expect(LANGUAGE_EXCEL_DATA[9].fullWidthMm).toBe(15);
    expect(LANGUAGE_EXCEL_DATA[9].whiteWidthMm).toBe(9);
    expect(LANGUAGE_EXCEL_DATA[9].blueWidthMm).toBe(6);
    expect(LANGUAGE_EXCEL_DATA[9].startXAxisMm).toBe(35);

    // Verify Milestone #39 (DEFINE 7 WORDS)
    expect(LANGUAGE_EXCEL_DATA[38].name).toBe('DEFINE 7 WORDS');
    expect(LANGUAGE_EXCEL_DATA[38].fullHeightMm).toBe(3);
    expect(LANGUAGE_EXCEL_DATA[38].fullWidthMm).toBe(25);
    expect(LANGUAGE_EXCEL_DATA[38].whiteWidthMm).toBe(15);
    expect(LANGUAGE_EXCEL_DATA[38].blueWidthMm).toBe(10);
    expect(LANGUAGE_EXCEL_DATA[38].startXAxisMm).toBe(125);

    // Total cumulative height must equal exactly 121 mm
    const totalHeightMm = LANGUAGE_EXCEL_DATA.reduce((sum, item) => sum + item.fullHeightMm, 0);
    expect(totalHeightMm).toBe(121);
  });

  test('Fine Motor - Adaptive Excel dataset contains all 29 milestones with exact measurements', () => {
    const { FINE_MOTOR_EXCEL_DATA } = require('../../../Views/CDC/StandardizedScales/GrossMotorChart');
    expect(FINE_MOTOR_EXCEL_DATA.length).toBe(29);

    // Verify Milestone #1 (FOLLOW TO MIDLINE)
    expect(FINE_MOTOR_EXCEL_DATA[0].name).toBe('FOLLOW TO MIDLINE');
    expect(FINE_MOTOR_EXCEL_DATA[0].fullHeightMm).toBe(5);
    expect(FINE_MOTOR_EXCEL_DATA[0].fullWidthMm).toBe(9);
    expect(FINE_MOTOR_EXCEL_DATA[0].whiteWidthMm).toBe(3);
    expect(FINE_MOTOR_EXCEL_DATA[0].blueWidthMm).toBe(6);
    expect(FINE_MOTOR_EXCEL_DATA[0].startXAxisMm).toBe(0);

    // Verify Milestone #2 (FOLLOW PAST MIDLINE)
    expect(FINE_MOTOR_EXCEL_DATA[1].name).toBe('FOLLOW PAST MIDLINE');
    expect(FINE_MOTOR_EXCEL_DATA[1].fullHeightMm).toBe(5);
    expect(FINE_MOTOR_EXCEL_DATA[1].fullWidthMm).toBe(13);
    expect(FINE_MOTOR_EXCEL_DATA[1].whiteWidthMm).toBe(8);
    expect(FINE_MOTOR_EXCEL_DATA[1].blueWidthMm).toBe(5);
    expect(FINE_MOTOR_EXCEL_DATA[1].startXAxisMm).toBe(5);

    // Verify Milestone #10 (PASS CUBE)
    expect(FINE_MOTOR_EXCEL_DATA[9].name).toBe('PASS CUBE');
    expect(FINE_MOTOR_EXCEL_DATA[9].fullHeightMm).toBe(3);
    expect(FINE_MOTOR_EXCEL_DATA[9].fullWidthMm).toBe(13);
    expect(FINE_MOTOR_EXCEL_DATA[9].whiteWidthMm).toBe(9);
    expect(FINE_MOTOR_EXCEL_DATA[9].blueWidthMm).toBe(4);
    expect(FINE_MOTOR_EXCEL_DATA[9].startXAxisMm).toBe(32);

    // Verify Milestone #20 (IMITATE VERTICAL LINE - 2 mm height)
    expect(FINE_MOTOR_EXCEL_DATA[19].name).toBe('IMITATE VERTICAL LINE');
    expect(FINE_MOTOR_EXCEL_DATA[19].fullHeightMm).toBe(2);
    expect(FINE_MOTOR_EXCEL_DATA[19].startXAxisMm).toBe(101);

    // Verify Milestone #29 (COPY ▢)
    expect(FINE_MOTOR_EXCEL_DATA[28].name).toBe('COPY ▢');
    expect(FINE_MOTOR_EXCEL_DATA[28].fullHeightMm).toBe(3);
    expect(FINE_MOTOR_EXCEL_DATA[28].fullWidthMm).toBe(16);
    expect(FINE_MOTOR_EXCEL_DATA[28].whiteWidthMm).toBe(11);
    expect(FINE_MOTOR_EXCEL_DATA[28].blueWidthMm).toBe(5);
    expect(FINE_MOTOR_EXCEL_DATA[28].startXAxisMm).toBe(134);

    // Total cumulative height must equal exactly 97 mm
    const totalHeightMm = FINE_MOTOR_EXCEL_DATA.reduce((sum, item) => sum + item.fullHeightMm, 0);
    expect(totalHeightMm).toBe(97);
  });

  test('Personal - Social Excel dataset contains all 25 milestones with exact measurements', () => {
    const { PERSONAL_SOCIAL_EXCEL_DATA } = require('../../../Views/CDC/StandardizedScales/GrossMotorChart');
    expect(PERSONAL_SOCIAL_EXCEL_DATA.length).toBe(25);

    // Verify Milestone #1 (REGARD FACE) - starts at 0, 0 white, 6 blue
    expect(PERSONAL_SOCIAL_EXCEL_DATA[0].name).toBe('REGARD FACE');
    expect(PERSONAL_SOCIAL_EXCEL_DATA[0].fullHeightMm).toBe(5);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[0].fullWidthMm).toBe(6);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[0].whiteWidthMm).toBe(0);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[0].blueWidthMm).toBe(6);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[0].startXAxisMm).toBe(0);

    // Verify Milestone #2 (SMILE RESPONSIVELY) - starts at 0, 6 white, 3 blue
    expect(PERSONAL_SOCIAL_EXCEL_DATA[1].name).toBe('SMILE RESPONSIVELY');
    expect(PERSONAL_SOCIAL_EXCEL_DATA[1].fullHeightMm).toBe(5);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[1].fullWidthMm).toBe(9);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[1].whiteWidthMm).toBe(6);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[1].blueWidthMm).toBe(3);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[1].startXAxisMm).toBe(0);

    // Verify Milestone #9 (WAVE BYE-BYE)
    expect(PERSONAL_SOCIAL_EXCEL_DATA[8].name).toBe('WAVE BYE-BYE');
    expect(PERSONAL_SOCIAL_EXCEL_DATA[8].fullHeightMm).toBe(3);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[8].fullWidthMm).toBe(30);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[8].whiteWidthMm).toBe(10);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[8].blueWidthMm).toBe(20);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[8].startXAxisMm).toBe(41);

    // Verify Milestone #12 (DRINK FROM CUP)
    expect(PERSONAL_SOCIAL_EXCEL_DATA[11].name).toBe('DRINK FROM CUP');
    expect(PERSONAL_SOCIAL_EXCEL_DATA[11].fullHeightMm).toBe(3);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[11].fullWidthMm).toBe(34);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[11].whiteWidthMm).toBe(26);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[11].blueWidthMm).toBe(8);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[11].startXAxisMm).toBe(50);

    // Verify Milestone #25 (PREPARE CEREAL)
    expect(PERSONAL_SOCIAL_EXCEL_DATA[24].name).toBe('PREPARE CEREAL');
    expect(PERSONAL_SOCIAL_EXCEL_DATA[24].fullHeightMm).toBe(3);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[24].fullWidthMm).toBe(27);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[24].whiteWidthMm).toBe(17);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[24].blueWidthMm).toBe(10);
    expect(PERSONAL_SOCIAL_EXCEL_DATA[24].startXAxisMm).toBe(112);

    // Total cumulative height must equal exactly 81 mm
    const totalHeightMm = PERSONAL_SOCIAL_EXCEL_DATA.reduce((sum, item) => sum + item.fullHeightMm, 0);
    expect(totalHeightMm).toBe(81);
  });

  test('AXIS_TICKS contains all 41 calibrated top and bottom X-axis indication lines', () => {
    const { AXIS_TICKS } = require('../../../Views/CDC/StandardizedScales/GrossMotorChart');
    expect(AXIS_TICKS.length).toBe(41);

    // Verify intermediate month indication line between 2m and 4m (at 3m: xMm = 18.75)
    const tick3m = AXIS_TICKS.find(t => t.ageMonths === 3);
    expect(tick3m).toBeDefined();
    expect(tick3m.isMajor).toBe(false);
    expect(tick3m.xMm).toBe(18.75);

    // Verify intermediate month indication line between 4m and 6m (at 5m: xMm = 31.25)
    const tick5m = AXIS_TICKS.find(t => t.ageMonths === 5);
    expect(tick5m).toBeDefined();
    expect(tick5m.isMajor).toBe(false);
    expect(tick5m.xMm).toBe(31.25);

    // Verify minor tick between 0m and 2m (at 1m: xMm = 6.25)
    const tick1m = AXIS_TICKS.find(t => t.ageMonths === 1);
    expect(tick1m).toBeDefined();
    expect(tick1m.isMajor).toBe(false);
    expect(tick1m.xMm).toBe(6.25);

    // Verify all major labeled ticks exist with correct labels
    const majorTicks = AXIS_TICKS.filter(t => t.isMajor);
    expect(majorTicks.length).toBe(12);
    expect(majorTicks.map(t => t.ageStr)).toEqual(['2', '4', '6', '9', '12', '15', '18', '24', '3', '4', '5', '6']);

    // Check quarter-year ticks between 24m and 36m (3y)
    const tick27m = AXIS_TICKS.find(t => t.ageMonths === 27);
    expect(tick27m).toBeDefined();
    expect(tick27m.xMm).toBe(103.125);
    expect(tick27m.isMajor).toBe(false);
  });

  describe('Denver II Milestone Auto-Selection by Age Line Intersections and Prior Months', () => {
    test('isDenverMilestoneApplicableForAge identifies milestones touched/passed through by Age Line and all preceding months', () => {
      // Milestone from Month 14 down to Month 1 (e.g. EQUAL MOVEMENTS gm_1, p25=0, p90=0.7)
      // When Age Line is at 15m, all milestones from Month 14 down to Month 1 must be selected
      const infantItem = DENVER_ITEMS.find(it => it.id === 'gm_1');
      expect(infantItem).toBeDefined();
      expect(isDenverMilestoneApplicableForAge(infantItem, 15)).toBe(true);
      expect(isDenverMilestoneApplicableForAge(infantItem, 0)).toBe(false);

      // Milestone through which the age line passes at 15 months (e.g. HELP IN HOUSE ps_13, p25=13.13, p90=17.38)
      const item15m = DENVER_ITEMS.find(it => it.id === 'ps_13');
      expect(item15m).toBeDefined();
      expect(isDenverMilestoneApplicableForAge(item15m, 15)).toBe(true);
      // At 10 months, age line does not touch it (10 < p25) -> false
      expect(isDenverMilestoneApplicableForAge(item15m, 10)).toBe(false);

      // Milestone that the Age Line does not touch (starts after 15m, e.g. PREPARE CEREAL ps_25, p25=38.88)
      const itemUntouched = DENVER_ITEMS.find(it => it.id === 'ps_25');
      expect(itemUntouched).toBeDefined();
      expect(isDenverMilestoneApplicableForAge(itemUntouched, 15)).toBe(false);
      // At 48 months, age line passes through it -> true
      expect(isDenverMilestoneApplicableForAge(itemUntouched, 48)).toBe(true);
    });

    test('selectDenverMilestonesForAge selects milestones touched by age line and prior months, leaving untouched unselected', () => {
      const infantItem = DENVER_ITEMS.find(it => it.id === 'gm_1'); // Month 1-14 item (p25=0)
      const item15m = DENVER_ITEMS.find(it => it.id === 'ps_13'); // Touched by age line at 15m (p25=13.13, p90=17.38)
      const itemUntouched = DENVER_ITEMS.find(it => it.id === 'ps_25'); // Untouched item (p25=38.88 > 15m)

      const initialScores = {
        [infantItem.id]: 'F' // Explicit therapist fail should be preserved
      };

      const result = selectDenverMilestonesForAge(15, initialScores);

      // Preserves manual F
      expect(result[infantItem.id]).toBe('F');

      // Milestone through which the age line passes at 15m is auto-selected as 'P'
      expect(result[item15m.id]).toBe('P');

      // Another preceding milestone from Month 14 down to Month 1 is auto-selected as 'P'
      const langItem = DENVER_ITEMS.find(it => it.id === 'lang_1');
      expect(result[langItem.id]).toBe('P');

      // Milestone that the age line does not touch (after 15m) remains unselected
      expect(result[itemUntouched.id]).toBeUndefined();
    });

    test('calculateDenverScore evaluates individual results for all four developmental domains according to priority rules', () => {
      // 1. Evaluate Age Line at 15m across all 4 domains based on priority rules:
      // - Gross Motor: 2 White, 1 Blue -> Caution (Rule 2)
      // - Fine Motor-Adaptive: 2 White, 1 Blue -> Caution (Rule 2)
      // - Language: 2 White, 2 Blue -> Suspect (Rule 3: > 1 Blue)
      // - Personal-Social: 5 White, 2 Blue -> Suspect (Rule 3: > 1 Blue)
      const baselineScores = selectDenverMilestonesForAge(15, {});
      const res15 = calculateDenverScore(baselineScores, DENVER_ITEMS, 15);

      expect(res15.domainResults).toBeDefined();
      expect(res15.domainResults.length).toBe(4);
      expect(res15.domainResults.map(d => d.title)).toEqual([
        'Gross Motor',
        'Language',
        'Fine Motor-Adaptive',
        'Personal-Social'
      ]);

      const gmDom = res15.domainResults.find(d => d.key === 'gross_motor');
      expect(gmDom.whiteIntersected).toBe(2);
      expect(gmDom.blueIntersected).toBe(1);
      expect(gmDom.result).toBe('Caution');
      expect(gmDom.color).toBe('primary');

      const fmDom = res15.domainResults.find(d => d.key === 'fine_motor');
      expect(fmDom.whiteIntersected).toBe(2);
      expect(fmDom.blueIntersected).toBe(1);
      expect(fmDom.result).toBe('Caution');
      expect(fmDom.color).toBe('primary');

      const langDom = res15.domainResults.find(d => d.key === 'language');
      expect(langDom.whiteIntersected).toBe(2);
      expect(langDom.blueIntersected).toBe(2);
      expect(langDom.result).toBe('Suspect');
      expect(langDom.color).toBe('danger');

      const psDom = res15.domainResults.find(d => d.key === 'personal_social');
      expect(psDom.whiteIntersected).toBe(5);
      expect(psDom.blueIntersected).toBe(2);
      expect(psDom.result).toBe('Suspect');
      expect(psDom.color).toBe('danger');

      // Overall result is Suspect because Language and Personal-Social have > 1 Blue
      expect(res15.classification).toContain('Suspect');
      expect(res15.badgeColor).toBe('danger');

      // 2. Age Line at 12m: Gross Motor and Fine Motor intersect White sections only -> Normal
      const scores12 = selectDenverMilestonesForAge(12, {});
      const res12 = calculateDenverScore(scores12, DENVER_ITEMS, 12);
      const gmDom12 = res12.domainResults.find(d => d.key === 'gross_motor');
      expect(gmDom12.blueIntersected).toBe(0);
      expect(gmDom12.whiteIntersected).toBeGreaterThanOrEqual(1);
      expect(gmDom12.result).toBe('Normal');
      expect(gmDom12.color).toBe('success');

      const fmDom12 = res12.domainResults.find(d => d.key === 'fine_motor');
      expect(fmDom12.blueIntersected).toBe(0);
      expect(fmDom12.whiteIntersected).toBeGreaterThanOrEqual(1);
      expect(fmDom12.result).toBe('Normal');
      expect(fmDom12.color).toBe('success');
    });

    test('calculateDenverScore handles empty or present Age Line Position appropriately', () => {
      // When age is empty or 0, no age line intersections are active
      const resEmpty = calculateDenverScore({}, DENVER_ITEMS, 0);
      resEmpty.domainResults.forEach(d => {
        expect(d.whiteIntersected).toBe(0);
        expect(d.blueIntersected).toBe(0);
      });

      // When Age Line Position is present (e.g. 15 months), intersections are populated
      const res15 = calculateDenverScore({}, DENVER_ITEMS, 15);
      const totalIntersected = res15.domainResults.reduce((sum, d) => sum + d.whiteIntersected + d.blueIntersected, 0);
      expect(totalIntersected).toBeGreaterThan(0);
    });
  });
});
