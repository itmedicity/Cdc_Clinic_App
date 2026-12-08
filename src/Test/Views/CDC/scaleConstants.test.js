import {
  SCORE_TEXT_TO_NUMERIC,
  SCORE_NUMERIC_TO_TEXT,
  SCORE_DESCRIPTIONS,
  VISIT_COLORS,
  getNumericScore,
  getTextScore,
  TDSC_27_GRAPH_ITEMS,
  TDSC_3_6_GRAPH_ITEMS,
  LEST_ITEMS_MASTER,
  LEST_0_3_GRAPH_ITEMS,
  LEST_3_6_GRAPH_ITEMS
} from '../../../Views/CDC/StandardizedScales/utils/scaleConstants';

describe('scaleConstants', () => {
  test('TDSC_27_GRAPH_ITEMS has exact 27 milestones matching the reference chart', () => {
    expect(TDSC_27_GRAPH_ITEMS.length).toBe(27);
    const expected = [
      { id: 1, start: 0, end: 2 },
      { id: 2, start: 1, end: 3 },
      { id: 3, start: 1, end: 4 },
      { id: 4, start: 3, end: 5 },
      { id: 5, start: 3, end: 6 },
      { id: 6, start: 4, end: 7 },
      { id: 7, start: 6, end: 11 },
      { id: 8, start: 6, end: 11 },
      { id: 9, start: 7, end: 11 },
      { id: 10, start: 7, end: 13 },
      { id: 11, start: 8, end: 13 },
      { id: 12, start: 10, end: 17 },
      { id: 13, start: 10, end: 17 },
      { id: 14, start: 11, end: 19 },
      { id: 15, start: 11, end: 20 },
      { id: 16, start: 12, end: 25 },
      { id: 17, start: 15, end: 25 },
      { id: 18, start: 21, end: 25 },
      { id: 19, start: 24, end: 27 },
      { id: 20, start: 26, end: 29 },
      { id: 21, start: 27, end: 30 },
      { id: 22, start: 26, end: 31 },
      { id: 23, start: 23, end: 32 },
      { id: 24, start: 30, end: 33 },
      { id: 25, start: 23, end: 35 },
      { id: 26, start: 33, end: 36 },
      { id: 27, start: 30, end: 36 }
    ];

    expected.forEach(exp => {
      const item = TDSC_27_GRAPH_ITEMS.find(i => i.id === exp.id);
      expect(item).toBeDefined();
      expect(item.start).toBe(exp.start);
      expect(item.end).toBe(exp.end);
      expect(item.end - item.start).toBe(exp.end - exp.start);
    });
  });

  test('TDSC_3_6_GRAPH_ITEMS has 24 milestones with valid ranges', () => {
    expect(TDSC_3_6_GRAPH_ITEMS.length).toBe(24);
    TDSC_3_6_GRAPH_ITEMS.forEach(item => {
      expect(item.start).toBeGreaterThanOrEqual(36);
      expect(item.end).toBeLessThanOrEqual(72);
      expect(item.end).toBeGreaterThan(item.start);
    });
  });

  test('LEST_ITEMS_MASTER / LEST_0_3_GRAPH_ITEMS has 33 milestones matching 0-3 years paper chart', () => {
    expect(LEST_ITEMS_MASTER.length).toBe(33);
    expect(LEST_0_3_GRAPH_ITEMS.length).toBe(33);
    LEST_ITEMS_MASTER.forEach(item => {
      expect(item.start).toBeGreaterThanOrEqual(0);
      expect(item.end).toBeLessThanOrEqual(36);
      expect(item.end).toBeGreaterThan(item.start);
    });
  });

  test('LEST_3_6_GRAPH_ITEMS has exact 31 milestones matching reference paper chart', () => {
    expect(LEST_3_6_GRAPH_ITEMS.length).toBe(31);

    // Items 1 to 5: 36 - 42m (width 6m)
    for (let id = 1; id <= 5; id++) {
      const item = LEST_3_6_GRAPH_ITEMS.find(i => i.id === id);
      expect(item.start).toBe(36);
      expect(item.end).toBe(42);
    }

    // Items 6 to 10: 36 - 48m (width 12m)
    for (let id = 6; id <= 10; id++) {
      const item = LEST_3_6_GRAPH_ITEMS.find(i => i.id === id);
      expect(item.start).toBe(36);
      expect(item.end).toBe(48);
    }

    // Items 24 to 31 end precisely at month 71
    for (let id = 24; id <= 31; id++) {
      const item = LEST_3_6_GRAPH_ITEMS.find(i => i.id === id);
      expect(item.end).toBe(71);
    }

    LEST_3_6_GRAPH_ITEMS.forEach(item => {
      expect(item.start).toBeGreaterThanOrEqual(36);
      expect(item.end).toBeLessThanOrEqual(72);
      expect(item.end).toBeGreaterThan(item.start);
    });
  });
  test('SCORE_TEXT_TO_NUMERIC maps codes correctly', () => {
    expect(SCORE_TEXT_TO_NUMERIC['P']).toBe(1);
    expect(SCORE_TEXT_TO_NUMERIC['F']).toBe(2);
    expect(SCORE_TEXT_TO_NUMERIC['R']).toBe(3);
    expect(SCORE_TEXT_TO_NUMERIC['UNKNOWN']).toBeUndefined();
  });

  test('SCORE_NUMERIC_TO_TEXT maps numbers correctly', () => {
    expect(SCORE_NUMERIC_TO_TEXT[1]).toBe('P');
    expect(SCORE_NUMERIC_TO_TEXT[2]).toBe('F');
    expect(SCORE_NUMERIC_TO_TEXT[3]).toBe('R');
  });

  test('getNumericScore and getTextScore helpers work correctly', () => {
    expect(getNumericScore('P')).toBe(1);
    expect(getNumericScore('F')).toBe(2);
    expect(getNumericScore('R')).toBe(3);
    expect(getNumericScore('X')).toBe(0);

    expect(getTextScore(1)).toBe('P');
    expect(getTextScore(2)).toBe('F');
    expect(getTextScore(3)).toBe('R');
    expect(getTextScore(0)).toBe('');
  });

  test('VISIT_COLORS contains array of hex colors', () => {
    expect(Array.isArray(VISIT_COLORS)).toBe(true);
    expect(VISIT_COLORS.length).toBeGreaterThanOrEqual(6);
    VISIT_COLORS.forEach(color => {
      expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  test('SCORE_DESCRIPTIONS has complete metadata for P, F, and R', () => {
    expect(SCORE_DESCRIPTIONS['P'].label).toContain('Passed');
    expect(SCORE_DESCRIPTIONS['F'].label).toContain('Delayed');
    expect(SCORE_DESCRIPTIONS['R'].label).toContain('Refused');
  });
});
