import {
  getTodayDateStr,
  formatDateToISO,
  normalizeGender,
  calculateAgeInMonths,
  formatAgeDisplay,
  extractPatientDemographics,
  formatAssignedPatient,
  isPatientUnder2Years,
  validateDobAndEdd,
  getAppropriateAssessmentAge,
  calculateAppropriateAgeInMonths
} from '../../../Views/CDC/utils/patientUtils';

describe('patientUtils', () => {
  test('getTodayDateStr returns valid YYYY-MM-DD string', () => {
    const today = getTodayDateStr();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('formatDateToISO handles dates, strings, timestamps, and invalid inputs', () => {
    expect(formatDateToISO('2026-09-18T10:30:00.000Z')).toBe('2026-09-18');
    expect(formatDateToISO(new Date('2026-01-01'))).toBe('2026-01-01');
    expect(formatDateToISO('')).toBe('');
    expect(formatDateToISO(null)).toBe('');
    expect(formatDateToISO('invalid-date-string')).toBe('');
  });

  test('normalizeGender normalizes varied gender codes to Male/Female', () => {
    expect(normalizeGender('M')).toBe('Male');
    expect(normalizeGender('m')).toBe('Male');
    expect(normalizeGender('MALE')).toBe('Male');
    expect(normalizeGender('1')).toBe('Male');
    expect(normalizeGender(1)).toBe('Male');

    expect(normalizeGender('F')).toBe('Female');
    expect(normalizeGender('f')).toBe('Female');
    expect(normalizeGender('FEMALE')).toBe('Female');
    expect(normalizeGender('2')).toBe('Female');
    expect(normalizeGender(2)).toBe('Female');

    expect(normalizeGender('')).toBe('');
    expect(normalizeGender(null)).toBe('');
  });

  test('calculateAgeInMonths calculates total months correctly', () => {
    expect(calculateAgeInMonths(2, 4)).toBe(28);
    expect(calculateAgeInMonths(0, 10)).toBe(10);
    expect(calculateAgeInMonths(3, 0)).toBe(36);
    expect(calculateAgeInMonths('1', '6')).toBe(18);
  });

  test('formatAgeDisplay formats human-readable labels', () => {
    expect(formatAgeDisplay(2, 4)).toBe('2 Years 4 Months');
    expect(formatAgeDisplay(1, 0)).toBe('1 Year');
    expect(formatAgeDisplay(3, 0)).toBe('3 Years');
    expect(formatAgeDisplay(0, 5)).toBe('5 Months');
    expect(formatAgeDisplay(0, 1)).toBe('1 Month');
    expect(formatAgeDisplay(0, 0)).toBe('0 Months');
  });

  test('extractPatientDemographics normalizes raw patient object correctly', () => {
    const rawPatient = {
      pt_no: 'MRD/2026/012',
      ptc_ptname: 'Baby of Sarah',
      ptd_dob: '2024-05-10T00:00:00.000Z',
      ptc_sex: 'F',
      ptn_yearage: 2,
      ptn_monthage: 4,
      assignment_id: 105,
      informant: 'Mother'
    };

    const demo = extractPatientDemographics(rawPatient);
    expect(demo.mrdNo).toBe('MRD/2026/012');
    expect(demo.name).toBe('Baby of Sarah');
    expect(demo.dob).toBe('2024-05-10');
    expect(demo.gender).toBe('Female');
    expect(demo.ageYears).toBe(2);
    expect(demo.ageMonths).toBe(4);
    expect(demo.totalAgeMonths).toBe(28);
    expect(demo.ageDisplay).toBe('2 Years 4 Months');
    expect(demo.assignmentId).toBe(105);
    expect(demo.informant).toBe('Mother');
  });

  test('formatAssignedPatient structures data for SelectPatientRecord including EDD', () => {
    const rawAssigned = {
      pt_no: '8872',
      ptc_ptname: 'Rahul Sharma',
      ptd_dob: '2023-01-15T00:00:00.000Z',
      edd: '2023-01-20',
      ptc_sex: 'M',
      ptn_yearage: 3,
      ptn_monthage: 2,
      assignment_id: 201
    };

    const formatted = formatAssignedPatient(rawAssigned);
    expect(formatted.patient_id).toBe('8872');
    expect(formatted.pt_no).toBe('8872');
    expect(formatted.name).toBe('Rahul Sharma');
    expect(formatted.dob).toBe('2023-01-15');
    expect(formatted.edd).toBe('2023-01-20');
    expect(formatted.gender).toBe('Male');
    expect(formatted.ageMonths).toBe(38);
    expect(formatted.assignment_id).toBe(201);
  });

  test('isPatientUnder2Years accurately determines age below 24 months', () => {
    expect(isPatientUnder2Years({ ageYears: 1, ageMonths: 6 })).toBe(true);
    expect(isPatientUnder2Years({ ageYears: 0, ageMonths: 8 })).toBe(true);
    expect(isPatientUnder2Years({ ageYears: 2, ageMonths: 0 })).toBe(false);
    expect(isPatientUnder2Years({ ageYears: 3, ageMonths: 2 })).toBe(false);
    expect(isPatientUnder2Years({ dob: '2026-01-01', assessmentDate: '2026-06-01' })).toBe(true);
    expect(isPatientUnder2Years({ dob: '2023-01-01', assessmentDate: '2026-06-01' })).toBe(false);
  });

  test('validateDobAndEdd validates mandatory EDD for < 2 yrs and optional for >= 2 yrs', () => {
    // Missing DOB is always invalid
    const noDob = validateDobAndEdd({ dob: '', ageYears: 1 });
    expect(noDob.isValid).toBe(false);
    expect(noDob.error).toContain('Date of Birth (DOB) is mandatory');

    // Under 2 years: EDD is mandatory
    const under2NoEdd = validateDobAndEdd({ dob: '2025-06-01', edd: '', ageYears: 0, ageMonths: 10 });
    expect(under2NoEdd.isValid).toBe(false);
    expect(under2NoEdd.error).toContain('Expected Date of Delivery (EDD) is mandatory for patients under 2 years of age');

    // Under 2 years with valid EDD passes
    const under2WithEdd = validateDobAndEdd({ dob: '2025-06-01', edd: '2025-06-15', ageYears: 0, ageMonths: 10 });
    expect(under2WithEdd.isValid).toBe(true);

    // 2 years and above: EDD is optional
    const over2NoEdd = validateDobAndEdd({ dob: '2022-01-15', edd: '', ageYears: 4, ageMonths: 0 });
    expect(over2NoEdd.isValid).toBe(true);

    const over2WithEdd = validateDobAndEdd({ dob: '2022-01-15', edd: '2022-01-20', ageYears: 4, ageMonths: 0 });
    expect(over2WithEdd.isValid).toBe(true);
  });

  test('getAppropriateAssessmentAge uses EDD for patients under 2 years and DOB for >= 2 years', () => {
    // Under 2 years with EDD uses EDD
    const under2 = getAppropriateAssessmentAge({
      dob: '2026-01-01',
      edd: '2026-02-01',
      assessmentDate: '2026-08-01',
      ageYears: 0,
      ageMonths: 7
    });
    expect(under2.isUnder2).toBe(true);
    expect(under2.calculationBasis).toBe('EDD');
    expect(under2.basisDate).toBe('2026-02-01');
    expect(under2.totalMonths).toBe(6); // 2026-08-01 - 2026-02-01 = 6 months

    // 2 years and above uses DOB
    const over2 = getAppropriateAssessmentAge({
      dob: '2023-01-01',
      edd: '2023-01-15',
      assessmentDate: '2026-01-01',
      ageYears: 3,
      ageMonths: 0
    });
    expect(over2.isUnder2).toBe(false);
    expect(over2.calculationBasis).toBe('DOB');
    expect(over2.basisDate).toBe('2023-01-01');
    expect(over2.totalMonths).toBe(36);
  });

  test('calculateAppropriateAgeInMonths calculates age in months using EDD for < 2 yrs and DOB for >= 2 yrs', () => {
    // Under 2 years: EDD calculation
    const ageMonthsUnder2 = calculateAppropriateAgeInMonths({
      dob: '2025-01-01',
      edd: '2025-02-01',
      assessmentDate: '2025-08-01',
      ageYears: 0,
      ageMonths: 7
    });
    expect(ageMonthsUnder2).toBe(6); // 2025-08-01 - 2025-02-01 = 6 months

    // 2 years and above: DOB calculation
    const ageMonthsOver2 = calculateAppropriateAgeInMonths({
      dob: '2022-06-01',
      edd: '2022-06-15',
      assessmentDate: '2025-06-01',
      ageYears: 3,
      ageMonths: 0
    });
    expect(ageMonthsOver2).toBe(36); // 2025-06-01 - 2022-06-01 = 36 months

    // Under 2 years without EDD falls back to DOB
    const ageMonthsFallback = calculateAppropriateAgeInMonths({
      dob: '2025-01-01',
      edd: '',
      assessmentDate: '2025-07-01',
      ageYears: 0,
      ageMonths: 6
    });
    expect(ageMonthsFallback).toBe(6);
  });
});
