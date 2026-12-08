import { API_URL, WS_URL, ELLIDER_API_URL } from '../../../Views/Constant/Static';

describe('Static Constants Unit Tests', () => {
  test('exports valid API_URL endpoint string', () => {
    expect(typeof API_URL).toBe('string');
    expect(API_URL).toContain('/api');
  });

  test('exports valid WS_URL websocket string', () => {
    expect(typeof WS_URL).toBe('string');
    expect(WS_URL).toMatch(/^http:\/\//);
  });

  test('exports valid ELLIDER_API_URL endpoint string', () => {
    expect(typeof ELLIDER_API_URL).toBe('string');
    expect(ELLIDER_API_URL).toContain('/api');
  });
});
