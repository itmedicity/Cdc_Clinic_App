import {
  validateEmail,
  isValidMobileNumber,
  isValidOTPMobileNumber,
  isValidPassword,
  removeEmojis,
  validateEnglishInput,
  normalizeDate
} from '../../../Views/Constant/Constant';

describe('Constant Utilities Unit Tests', () => {
  describe('validateEmail', () => {
    test('returns true for valid email addresses', () => {
      expect(validateEmail('doctor@medicity.com')).toBe(true);
      expect(validateEmail('test.user@domain.org')).toBe(true);
    });

    test('returns false for invalid email addresses', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('user@domain')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });
  });

  describe('isValidMobileNumber', () => {
    test('returns true for 10-digit phone numbers', () => {
      expect(isValidMobileNumber('9876543210')).toBe(true);
    });

    test('returns false for non-10 digit numbers', () => {
      expect(isValidMobileNumber('12345')).toBe(false);
      expect(isValidMobileNumber('987654321099')).toBe(false);
      expect(isValidMobileNumber('abc1234567')).toBe(false);
    });
  });

  describe('isValidOTPMobileNumber', () => {
    test('returns true for 12-digit phone numbers', () => {
      expect(isValidOTPMobileNumber('919876543210')).toBe(true);
    });

    test('returns false for non-12 digit numbers', () => {
      expect(isValidOTPMobileNumber('9876543210')).toBe(false);
    });
  });

  describe('isValidPassword', () => {
    test('validates passwords with uppercase, lowercase, digit, and special char', () => {
      expect(isValidPassword('Pass123!')).toBe(true);
    });

    test('rejects simple or weak passwords', () => {
      expect(isValidPassword('12345')).toBe(false);
      expect(isValidPassword('password')).toBe(false);
    });
  });

  describe('removeEmojis', () => {
    test('strips emojis from string', () => {
      expect(removeEmojis('Hello 😊 World 🚀')).toBe('Hello  World ');
    });
  });

  describe('validateEnglishInput', () => {
    test('returns true for English text', () => {
      expect(validateEnglishInput('Dr. John Doe, MD')).toBe(true);
    });
  });

  describe('normalizeDate', () => {
    test('formats valid date string to YYYY-MM-DD', () => {
      expect(normalizeDate('2026-09-24T10:00:00Z')).toBe('2026-09-24');
    });

    test('returns empty string for invalid date', () => {
      expect(normalizeDate('invalid-date')).toBe('');
    });
  });
});
