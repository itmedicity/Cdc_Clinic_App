/**
 * Reusable Patient & Demographic Normalization Utilities for CDC Module.
 * Consolidates repeated parsing, age calculation, gender normalization,
 * and demographic extraction across CDC clinical forms and assessments.
 */

/**
 * Returns today's date formatted as 'YYYY-MM-DD' in local timezone.
 * @returns {string}
 */
export const getTodayDateStr = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Safely parses any date value (string, Date, timestamp) to 'YYYY-MM-DD' date string in local timezone.
 * Preserves exact date for strings already formatted as YYYY-MM-DD, and formats timestamp/ISO dates locally.
 * @param {string | number | Date | null | undefined} rawDate
 * @returns {string}
 */
export const formatDateToISO = (rawDate) => {
  if (!rawDate) return '';
  if (typeof rawDate === 'string') {
    const trimmed = rawDate.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
  }
  try {
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch {
    return '';
  }
};

/**
 * Normalizes raw gender / sex values into clean display strings ('Male' | 'Female' | raw).
 * Handles 'M', 'F', '1', '2', 'Male', 'Female', etc.
 * @param {string | number | null | undefined} rawSex
 * @returns {string}
 */
export const normalizeGender = (rawSex) => {
  if (rawSex === null || rawSex === undefined || rawSex === '') return '';
  const str = String(rawSex).trim().toUpperCase();
  if (str === 'M' || str === 'MALE' || str === '1') return 'Male';
  if (str === 'F' || str === 'FEMALE' || str === '2') return 'Female';
  return String(rawSex);
};

/**
 * Calculates total age in months from years and months.
 * @param {number | string} years
 * @param {number | string} months
 * @returns {number}
 */
export const calculateAgeInMonths = (years, months) => {
  const y = Number(years) || 0;
  const m = Number(months) || 0;
  return (y * 12) + m;
};

/**
 * Formats age into human-readable label (e.g. '2 Years 4 Months' or '6 Months').
 * @param {number | string} years
 * @param {number | string} months
 * @returns {string}
 */
export const formatAgeDisplay = (years, months) => {
  const y = Number(years) || 0;
  const m = Number(months) || 0;
  if (y > 0 && m > 0) return `${y} Years ${m} Months`;
  if (y > 0) return `${y} Year${y > 1 ? 's' : ''}`;
  if (m > 0) return `${m} Month${m > 1 ? 's' : ''}`;
  return '0 Months';
};

/**
 * Normalizes a raw patient record from API (e.g. therapy_patient, therapy_assignments, assigned-patients)
 * into a uniform demographic model.
 * 
 * @param {Object} target - Raw patient object
 * @returns {Object} Normalized patient demographic object
 */
export const extractPatientDemographics = (target) => {
  if (!target) {
    return {
      patientId: '',
      ptNo: '',
      mrdNo: '',
      name: '',
      dob: '',
      edd: '',
      gender: '',
      ageYears: 0,
      ageMonths: 0,
      totalAgeMonths: 0,
      ageDisplay: '',
      informant: '',
      assignmentId: null,
      doctorName: '',
      headCircCm: 0,
      heightCm: 0,
      weightKg: 0
    };
  }

  const patientId = target.patient_id || target.pt_no || target.id || '';
  const mrdNo = (target.pt_no || target.mrdNo || (patientId ? `MRD-${patientId}` : '')).toString().trim();
  const name = target.ptc_ptname || target.name || target.patient_name || (mrdNo ? `Patient (${mrdNo})` : '');
  const dob = formatDateToISO(target.ptd_dob || target.dob);
  const edd = formatDateToISO(target.edd || target.ptd_edd || target.expected_delivery_date);
  const gender = normalizeGender(target.ptc_sex || target.gender || target.sex);

  const yearage = target.ptn_yearage !== undefined && target.ptn_yearage !== null
    ? Number(target.ptn_yearage)
    : Number(target.ageYears || target.chronoAgeYrs || 0);

  const monthage = target.ptn_monthage !== undefined && target.ptn_monthage !== null
    ? Number(target.ptn_monthage)
    : Number(target.ageMonths || target.chronoAgeMo || 0);

  const totalAgeMonths = (yearage * 12) + monthage;
  const ageDisplay = formatAgeDisplay(yearage, monthage);
  const assignmentId = target.assignment_id || target.assignmentId || null;
  const informant = target.informant || '';
  const doctorName = target.doctorName || target.do_name || target.examinerName || '';

  return {
    patientId,
    ptNo: mrdNo,
    mrdNo,
    name,
    dob,
    edd,
    gender,
    ageYears: yearage,
    ageMonths: monthage,
    totalAgeMonths: totalAgeMonths || monthage,
    ageDisplay,
    informant,
    assignmentId,
    doctorName,
    headCircCm: Number(target.headCircCm) || 0,
    heightCm: Number(target.heightCm) || 0,
    weightKg: Number(target.weightKg) || 0
  };
};

/**
 * Maps raw assigned patient items from therapy_assignments/by-date into uniform structures
 * used by SelectPatientRecord and standard scale forms.
 * 
 * @param {Object} pt - Raw assigned patient object
 * @returns {Object}
 */
export const formatAssignedPatient = (pt) => {
  if (!pt) return null;
  const demo = extractPatientDemographics(pt);
  return {
    patient_id: demo.mrdNo || demo.patientId,
    pt_no: demo.mrdNo || demo.patientId,
    id: demo.mrdNo || demo.patientId,
    ptc_ptname: demo.name,
    name: demo.name,
    ptd_dob: demo.dob,
    dob: demo.dob,
    edd: demo.edd,
    ptd_edd: demo.edd,
    ptn_yearage: demo.ageYears,
    ptn_monthage: demo.ageMonths,
    ptn_dayage: pt.ptn_dayage || 0,
    ageMonths: demo.totalAgeMonths || demo.ageMonths,
    gender: demo.gender,
    ptc_sex: demo.gender,
    assignment_id: demo.assignmentId,
    informant: demo.informant,
    doctorName: demo.doctorName
  };
};

/**
 * Determines whether a patient is under 2 years of age (< 24 months / < 730 days).
 * Accepts patient object, demographics, or direct number of months.
 * @param {Object | number | null | undefined} patientOrAge
 * @returns {boolean}
 */
export const isPatientUnder2Years = (patientOrAge) => {
  if (patientOrAge === null || patientOrAge === undefined || patientOrAge === '') return false;

  if (typeof patientOrAge === 'number') {
    return patientOrAge >= 0 && patientOrAge < 24;
  }

  const rawYears = patientOrAge.ageYears ?? patientOrAge.ptn_yearage ?? patientOrAge.yearage;
  const rawMonths = patientOrAge.ageMonths ?? patientOrAge.ptn_monthage ?? patientOrAge.monthage ?? patientOrAge.totalAgeMonths;

  if (rawYears !== undefined && rawYears !== null && rawYears !== '') {
    const y = Number(rawYears);
    const m = Number(rawMonths) || 0;
    if (!isNaN(y)) {
      return (y * 12 + m) < 24;
    }
  }

  if (rawMonths !== undefined && rawMonths !== null && rawMonths !== '') {
    const m = Number(rawMonths);
    if (!isNaN(m)) {
      return m < 24;
    }
  }

  const dobStr = patientOrAge.dob || patientOrAge.ptd_dob;
  if (dobStr) {
    const dob = new Date(dobStr);
    const refDate = patientOrAge.assessmentDate || patientOrAge.assessment_date || patientOrAge.date
      ? new Date(patientOrAge.assessmentDate || patientOrAge.assessment_date || patientOrAge.date)
      : new Date();
    if (!isNaN(dob.getTime()) && !isNaN(refDate.getTime())) {
      const diffMs = refDate.getTime() - dob.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      return diffDays < 730;
    }
  }

  return false;
};

/**
 * Calculates calendar age components (years, months, totalMonths, days) between fromDate and toDate.
 * @param {string | Date} fromDate
 * @param {string | Date} [toDate]
 * @returns {{ years: number, months: number, totalMonths: number, days: number }}
 */
export const calculateAgeFromDate = (fromDate, toDate = new Date()) => {
  if (!fromDate) return { years: 0, months: 0, totalMonths: 0, days: 0 };
  const start = new Date(fromDate);
  const end = toDate ? new Date(toDate) : new Date();
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { years: 0, months: 0, totalMonths: 0, days: 0 };
  }

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalMonths = (years * 12) + months + (days >= 15 ? 1 : 0);
  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    totalMonths: Math.max(0, totalMonths),
    days: Math.max(0, days)
  };
};

/**
 * Resolves the appropriate date and age in months for assessment calculations:
 * - Patients under 2 years (< 24 months): calculate age in months using Expected Date of Delivery (EDD).
 *   (Falls back to DOB if EDD is not provided or pending entry).
 * - Patients 2 years and above (>= 24 months): calculate age in months using Date of Birth (DOB).
 * 
 * @param {Object} params
 * @param {string} [params.dob]
 * @param {string} [params.edd]
 * @param {string} [params.assessmentDate]
 * @param {number|string} [params.ageMonths]
 * @param {number|string} [params.ageYears]
 * @returns {Object}
 */
export const getAppropriateAssessmentAge = ({ dob, edd, assessmentDate, ageMonths, ageYears }) => {
  const refDate = assessmentDate || new Date();
  const under2 = isPatientUnder2Years({ ageYears, ageMonths, dob, assessmentDate: refDate });

  // Patients under 2 years (< 24 months): calculate age in months using EDD
  if (under2) {
    if (edd) {
      const fromEdd = calculateAgeFromDate(edd, refDate);
      return {
        isUnder2: true,
        calculationBasis: 'EDD',
        basisDate: edd,
        totalMonths: fromEdd.totalMonths,
        years: fromEdd.years,
        months: fromEdd.months,
        days: fromEdd.days,
        ageDisplay: `${fromEdd.totalMonths} Months (via EDD)`
      };
    } else if (dob) {
      const fromDob = calculateAgeFromDate(dob, refDate);
      return {
        isUnder2: true,
        calculationBasis: 'DOB',
        basisDate: dob,
        totalMonths: fromDob.totalMonths,
        years: fromDob.years,
        months: fromDob.months,
        days: fromDob.days,
        ageDisplay: formatAgeDisplay(fromDob.years, fromDob.months)
      };
    }
  }

  // Patients aged 2 years and above (>= 24 months): calculate age in months using DOB
  if (dob) {
    const fromDob = calculateAgeFromDate(dob, refDate);
    return {
      isUnder2: false,
      calculationBasis: 'DOB',
      basisDate: dob,
      totalMonths: fromDob.totalMonths,
      years: fromDob.years,
      months: fromDob.months,
      days: fromDob.days,
      ageDisplay: formatAgeDisplay(fromDob.years, fromDob.months)
    };
  }

  const fallbackTotal = calculateAgeInMonths(ageYears, ageMonths) || Number(ageMonths) || 0;
  return {
    isUnder2: under2,
    calculationBasis: under2 && edd ? 'EDD' : 'DOB',
    basisDate: under2 && edd ? edd : dob,
    totalMonths: fallbackTotal,
    years: Number(ageYears) || 0,
    months: Number(ageMonths) || 0,
    days: 0,
    ageDisplay: formatAgeDisplay(ageYears, ageMonths)
  };
};

/**
 * Calculates the age in months according to CDC clinical rules:
 * - For all patients aged 2 years and above (>= 24 months): calculate age in months using Date of Birth (DOB).
 * - For patients under 2 years of age (< 24 months): calculate age in months using Expected Date of Delivery (EDD).
 *   (Falls back to DOB if EDD is not provided).
 * 
 * @param {Object} params
 * @param {string | Date} [params.dob] - Date of Birth
 * @param {string | Date} [params.edd] - Expected Date of Delivery
 * @param {string | Date} [params.assessmentDate] - Reference assessment date (defaults to today)
 * @param {number | string} [params.ageYears] - Fallback chronological age in years
 * @param {number | string} [params.ageMonths] - Fallback chronological age in months
 * @returns {number} Age in months
 */
export const calculateAppropriateAgeInMonths = ({ dob, edd, assessmentDate, ageYears, ageMonths }) => {
  const appropriate = getAppropriateAssessmentAge({ dob, edd, assessmentDate, ageYears, ageMonths });
  return appropriate.totalMonths;
};

/**
 * Validates DOB and EDD according to clinical rules:
 * - Patients under 2 years of age: EDD is mandatory.
 * - Patients aged 2 years and above: DOB should be used as the primary date, and EDD is optional.
 * 
 * @param {Object} params
 * @param {string} params.dob
 * @param {string} [params.edd]
 * @param {number|string} [params.ageYears]
 * @param {number|string} [params.ageMonths]
 * @param {string} [params.assessmentDate]
 * @returns {{ isValid: boolean, error?: string }}
 */
export const validateDobAndEdd = ({ dob, edd, ageYears, ageMonths, assessmentDate }) => {
  if (!dob || String(dob).trim() === '') {
    return { isValid: false, error: 'Date of Birth (DOB) is mandatory in Demographic Information.' };
  }

  const under2 = isPatientUnder2Years({ ageYears, ageMonths, dob, assessmentDate });
  if (under2 && (!edd || String(edd).trim() === '')) {
    return { isValid: false, error: 'Expected Date of Delivery (EDD) is mandatory for patients under 2 years of age.' };
  }

  return { isValid: true };
};
