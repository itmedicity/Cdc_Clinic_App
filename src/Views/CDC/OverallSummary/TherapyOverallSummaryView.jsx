import React, { useState, useMemo, useEffect } from 'react';
import {
  Box, Sheet, Typography, Button, Textarea, Card, Grid,
  Chip, IconButton, Tooltip, Alert, Modal, ModalDialog, ModalClose,
  Input, FormLabel, Divider, Avatar
} from '@mui/joy';
import {
  Save, AutoAwesome, Refresh, Edit, Print,
  Person, Search,
  FactCheck, MedicalServices, Psychology, ShowChart, ArrowForward,
  BookmarkAdded
} from '@mui/icons-material';
import SelectPatientRecord from '../components/SelectPatientRecord';
import {
  saveOverallSummaryApi,
  updateOverallSummaryApi,
  useOverallSummaryByPatient,
  useAllOverallSummaries,
  useGrowthRecordsByPatient,
  useParentVitalsByPatient,
  useTherapyPatients,
  useTherapyVisits,
  useTherapyAssignments,
  useClinicalAssessmentsByDate,
  useDevAssessmentsByDate,
  useLestAssessmentsByDate,
  useTdscAssessmentsByDate,
  useDenverAssessmentsByDate,
  useMChatAssessmentsByDate,
  useVsmsAssessmentsByDate,
  useTabcAssessmentsByDate,
  useDevFollowUpByPtNo
} from '../../../commonApi/commonApi';
import { succesNofity, warningNofity, errorNofity, infoNofity, EmpauthId } from '../../Constant/Constant';
import { getAppropriateAssessmentAge } from '../utils/patientUtils';

export default function TherapyOverallSummaryView() {
  // Real patient master list, visits & therapy assignments from database
  const { data: realPatients = [] } = useTherapyPatients();
  const { data: therapyVisits = [] } = useTherapyVisits();
  const { data: therapyAssignments = [] } = useTherapyAssignments();

  // Saved summaries list across all patients
  const { data: allSavedSummaries = [], refetch: refetchAllSummaries } = useAllOverallSummaries();

  // State management
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [appliedDate, setAppliedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedPtNo, setSelectedPtNo] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [overallSummaryText, setOverallSummaryText] = useState('');
  const [editingSummarySlno, setEditingSummarySlno] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);

  // Fetch real assessment records from database
  const { data: allClinical = [] } = useClinicalAssessmentsByDate();
  const { data: allDev = [] } = useDevAssessmentsByDate();
  const { data: allLest = [] } = useLestAssessmentsByDate();
  const { data: allTdsc = [] } = useTdscAssessmentsByDate();
  const { data: allDenver = [] } = useDenverAssessmentsByDate();
  const { data: allMChat = [] } = useMChatAssessmentsByDate();
  const { data: allVsms = [] } = useVsmsAssessmentsByDate();
  const { data: allTabc = [] } = useTabcAssessmentsByDate();
  const { data: devFollowUps = [] } = useDevFollowUpByPtNo(selectedPtNo);

  // Fetch patient overall summaries history from backend for active patient
  const {
    data: historyList = [],
    refetch: refetchHistory
  } = useOverallSummaryByPatient(selectedPtNo);

  // Fetch real growth records & parent vitals for selected patient
  const { data: growthRecords = [] } = useGrowthRecordsByPatient(selectedPtNo);
  const { data: parentVitals = null } = useParentVitalsByPatient(selectedPtNo);

  // Helper matcher function for MRD / Patient Number
  const matchesPtNo = (ptNo, itemPtNo) => {
    if (!ptNo || !itemPtNo) return false;
    return String(itemPtNo).trim() === String(ptNo).trim();
  };

  // Filter patients who are present in therapy_assignments table (or visits/assessments) on appliedDate
  const visitingPatientsOnDate = useMemo(() => {
    const targetDate = appliedDate || selectedDate;
    if (!targetDate) return [];

    const ptNoSet = new Set();
    const patientMap = new Map();

    // 1. From therapy_assignments table (Primary Source for assigned therapy patients)
    therapyAssignments.forEach(ta => {
      const taDate = ta.assignment_date ? String(ta.assignment_date).split('T')[0] : (ta.created_date ? String(ta.created_date).split('T')[0] : '');
      if (taDate === targetDate && ta.pt_no) {
        const cleanedPtNo = String(ta.pt_no).trim();
        ptNoSet.add(cleanedPtNo);
        if (!patientMap.has(cleanedPtNo)) {
          patientMap.set(cleanedPtNo, {
            pt_no: cleanedPtNo,
            ptc_ptname: ta.ptc_ptname || ta.pt_name || `Patient (${cleanedPtNo})`,
            ptn_yearage: ta.ptn_yearage,
            ptn_monthage: ta.ptn_monthage,
            ptc_sex: ta.ptc_sex,
            ptd_dob: ta.ptd_dob,
            edd: ta.edd,
            patient_id: ta.assignment_id
          });
        }
      }
    });

    // 2. From therapy_visits table
    therapyVisits.forEach(v => {
      const vDate = v.vsd_date ? String(v.vsd_date).split('T')[0] : (v.created_date ? String(v.created_date).split('T')[0] : '');
      if (vDate === targetDate && v.pt_no) {
        ptNoSet.add(String(v.pt_no).trim());
      }
    });

    // 3. From clinical assessment conducted on targetDate
    allClinical.forEach(a => {
      const aDate = a.assessment_date ? String(a.assessment_date).split('T')[0] : (a.main_created_date ? String(a.main_created_date).split('T')[0] : '');
      if (aDate === targetDate && a.pt_no) ptNoSet.add(String(a.pt_no).trim());
    });

    // 4. From dev assessment conducted on targetDate
    allDev.forEach(a => {
      const aDate = a.assessment_date ? String(a.assessment_date).split('T')[0] : '';
      if (aDate === targetDate && a.pt_no) ptNoSet.add(String(a.pt_no).trim());
    });

    // 5. From other scales
    allLest.forEach(a => { if ((a.assessment_date === targetDate || a.date === targetDate) && a.pt_no) ptNoSet.add(String(a.pt_no).trim()); });
    allTdsc.forEach(a => { if ((a.assessment_date === targetDate || a.date === targetDate) && a.pt_no) ptNoSet.add(String(a.pt_no).trim()); });
    allDenver.forEach(a => { if ((a.assessment_date === targetDate || a.date === targetDate) && a.pt_no) ptNoSet.add(String(a.pt_no).trim()); });
    allMChat.forEach(a => { if ((a.assessment_date === targetDate || a.date === targetDate) && a.pt_no) ptNoSet.add(String(a.pt_no).trim()); });
    allVsms.forEach(a => { if ((a.assessment_date === targetDate || a.date === targetDate) && a.pt_no) ptNoSet.add(String(a.pt_no).trim()); });
    allTabc.forEach(a => { if ((a.assessment_date === targetDate || a.date === targetDate) && a.pt_no) ptNoSet.add(String(a.pt_no).trim()); });

    if (ptNoSet.size === 0) return [];

    const resultList = [];
    ptNoSet.forEach(ptNo => {
      const realMatch = realPatients.find(p => String(p.pt_no).trim() === ptNo);
      if (realMatch) {
        resultList.push(realMatch);
      } else if (patientMap.has(ptNo)) {
        resultList.push(patientMap.get(ptNo));
      } else {
        resultList.push({ pt_no: ptNo, ptc_ptname: `Patient (${ptNo})` });
      }
    });

    return resultList;
  }, [appliedDate, selectedDate, therapyAssignments, therapyVisits, realPatients, allClinical, allDev, allLest, allTdsc, allDenver, allMChat, allVsms, allTabc]);

  // Active Selected Patient Object
  const selectedPatient = useMemo(() => {
    if (!selectedPtNo && !selectedPatientId) return null;
    return realPatients.find(p =>
      String(p.pt_no).trim() === String(selectedPtNo).trim() ||
      String(p.id) === String(selectedPatientId) ||
      String(p.patient_id) === String(selectedPatientId)
    ) || null;
  }, [realPatients, selectedPtNo, selectedPatientId]);

  // Dynamically calculate age display for selected patient using EDD (<2 yrs) or DOB (>=2 yrs)
  const selectedPatientAgeDisplay = useMemo(() => {
    if (!selectedPatient) return '0Y 0M';
    const dobStr = selectedPatient.ptd_dob ? new Date(selectedPatient.ptd_dob).toISOString().split('T')[0] : (selectedPatient.dob || '');
    const eddStr = selectedPatient.edd ? new Date(selectedPatient.edd).toISOString().split('T')[0] : (selectedPatient.ptd_edd || '');
    const appropriate = getAppropriateAssessmentAge({
      dob: dobStr,
      edd: eddStr,
      ageYears: selectedPatient.ptn_yearage ?? selectedPatient.ageYears,
      ageMonths: selectedPatient.ptn_monthage ?? selectedPatient.ageMonths,
      assessmentDate: selectedDate
    });
    return appropriate.ageDisplay || `${selectedPatient.ptn_yearage || 0}Y ${selectedPatient.ptn_monthage || 0}M`;
  }, [selectedPatient, selectedDate]);

  // Compile short patient-wise overall summary note automatically on the basis of conducted assessments
  const compilePatientSummaryText = (ptNo, targetDate = appliedDate || selectedDate) => {
    if (!ptNo) return '';

    const conductedFindings = [];

    // 1. Initial Clinical Assessment
    const initForm = allClinical.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo || a.patient_mrd_no));
    if (initForm) {
      let initParts = [];
      if (initForm.chief_complaints || initForm.chiefComplaints) initParts.push(`Chief Complaints: ${initForm.chief_complaints || initForm.chiefComplaints}`);
      if (initForm.impressions || initForm.diagnosis) initParts.push(`Impression: ${initForm.impressions || initForm.diagnosis}`);
      if (initForm.treatment_plan || initForm.actionPlan) initParts.push(`Plan: ${initForm.treatment_plan || initForm.actionPlan}`);
      conductedFindings.push(`• Initial Clinical Assessment: ${initParts.length > 0 ? initParts.join(' | ') : 'Evaluated'}`);
    }

    // 2. Developmental Assessment Form
    const devForm = allDev.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    if (devForm) {
      let devParts = [];
      if (devForm.dqScore || devForm.dq) devParts.push(`DQ Score: ${devForm.dqScore || devForm.dq}`);
      if (devForm.gross_motor_age) devParts.push(`Gross Motor: ${devForm.gross_motor_age}`);
      if (devForm.fine_motor_age) devParts.push(`Fine Motor: ${devForm.fine_motor_age}`);
      if (devForm.language_expressive_age) devParts.push(`Language: ${devForm.language_expressive_age}`);
      if (devForm.personal_social_age) devParts.push(`Social: ${devForm.personal_social_age}`);
      if (devForm.impressions || devForm.impression) devParts.push(`Impression: ${devForm.impressions || devForm.impression}`);
      conductedFindings.push(`• Developmental Assessment: ${devParts.join(' | ')}`);
    }

    // 3. LEST
    const lestForm = allLest.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    if (lestForm) {
      const delayText = (lestForm.has_delay || lestForm.hasDelay) ? 'Delay Present' : 'Normal';
      const status = lestForm.overall_status || lestForm.overallStatus || lestForm.result || 'Completed';
      conductedFindings.push(`• LEST (Language Scale): ${status} (${delayText})`);
    }

    // 4. TDSC
    const tdscForm = allTdsc.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    if (tdscForm) {
      const res = tdscForm.overall_status || tdscForm.overallStatus || tdscForm.result || 'Completed';
      const score = tdscForm.milestone_score || tdscForm.score;
      conductedFindings.push(`• TDSC (Dev Screening): ${res}${score ? ` | Score: ${score}` : ''}`);
    }

    // 5. Denver II
    const denverForm = allDenver.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    if (denverForm) {
      const res = denverForm.overall_result || denverForm.overallResult || 'Completed';
      conductedFindings.push(`• Denver II Screening: ${res}`);
    }

    // 6. M-CHAT-R/F
    const mchatForm = allMChat.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    if (mchatForm) {
      const score = mchatForm.total_score !== undefined ? mchatForm.total_score : mchatForm.totalScore;
      const risk = mchatForm.risk_level || mchatForm.riskLevel || 'Low Risk';
      conductedFindings.push(`• M-CHAT-R/F Autism Screening: Risk Level - ${risk}${score !== undefined ? ` (Score: ${score})` : ''}`);
    }

    // 7. VSMS
    const vsmsForm = allVsms.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    if (vsmsForm) {
      const sq = vsmsForm.social_quotient || vsmsForm.sq;
      const sa = vsmsForm.sa_months || vsmsForm.saMonths || vsmsForm.socialAge;
      const cat = vsmsForm.category || vsmsForm.interpretation;
      conductedFindings.push(`• VSMS (Social Maturity): ${sq ? `SQ: ${sq}` : ''}${sa ? ` | Social Age: ${sa}M` : ''}${cat ? ` (${cat})` : ''}`);
    }

    // 8. TABC
    const tabcForm = allTabc.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    if (tabcForm) {
      const severity = tabcForm.severity || tabcForm.result || 'Low Risk';
      const score = tabcForm.total_score !== undefined ? tabcForm.total_score : tabcForm.totalScore;
      conductedFindings.push(`• TABC (Autism Behavior): Severity - ${severity}${score !== undefined ? ` (Score: ${score})` : ''}`);
    }

    // 9. Growth Charts
    const ptGrowth = growthRecords.filter(g => matchesPtNo(ptNo, g.pt_no));
    if (ptGrowth && ptGrowth.length > 0) {
      const latest = ptGrowth[ptGrowth.length - 1];
      let growthItems = [];
      if (latest.weight_kg) growthItems.push(`Weight: ${latest.weight_kg} kg`);
      if (latest.height_cm) growthItems.push(`Height: ${latest.height_cm} cm`);
      if (latest.head_circumference_cm) growthItems.push(`Head Circ: ${latest.head_circumference_cm} cm`);
      if (latest.bmi) growthItems.push(`BMI: ${latest.bmi}`);
      conductedFindings.push(`• Anthropometrics & Growth: ${growthItems.join(' | ')}`);
    }

    if (parentVitals && (parentVitals.father_height_cm || parentVitals.mother_height_cm)) {
      const fH = parentVitals.father_height_cm || 'N/A';
      const mH = parentVitals.mother_height_cm || 'N/A';
      const mph = parentVitals.mph_cm ? `${parentVitals.mph_cm} cm` : 'Calculated';
      conductedFindings.push(`• Mid-Parental Height: MPH ${mph} (Father: ${fH} cm, Mother: ${mH} cm)`);
    }

    let text = '';
    if (conductedFindings.length > 0) {
      text += `EVALUATED ASSESSMENT FINDINGS:\n` + conductedFindings.join('\n') + `\n\n`;
    } else {
      text += `EVALUATED ASSESSMENT FINDINGS:\n• No individual clinical scale assessments completed yet for this patient.\n\n`;
    }

    text += `OVERALL RECOMMENDATIONS & CARE PLAN:\n`;
    text += `1. Multi-disciplinary therapy initiation as indicated by assessments.\n`;
    text += `2. Developmental monitoring every 3 to 6 months.`;

    return text;
  };

  // Helper to check if a patient has saved summary in database
  const getSavedSummaryForPatient = (ptNo) => {
    if (!ptNo) return null;
    return allSavedSummaries.find(s => matchesPtNo(ptNo, s.pt_no)) || null;
  };

  // Handle patient selection from patient list
  const handleSelectPatient = (patientObj) => {
    if (!patientObj) return;
    const ptNo = patientObj.pt_no || '';
    setSelectedPatientId(patientObj.id || patientObj.patient_id || '');
    setSelectedPtNo(ptNo);

    // Check if patient already has a saved overall summary in DB
    const savedRec = getSavedSummaryForPatient(ptNo);
    if (savedRec && savedRec.overall_summary) {
      setOverallSummaryText(savedRec.overall_summary);
      setEditingSummarySlno(savedRec.summary_slno);
    } else {
      const compiled = compilePatientSummaryText(ptNo, appliedDate);
      setOverallSummaryText(compiled);
      setEditingSummarySlno(null);
    }
  };

  // Set default selected patient if list updates and no patient selected
  useEffect(() => {
    if (visitingPatientsOnDate.length > 0 && !selectedPtNo) {
      handleSelectPatient(visitingPatientsOnDate[0]);
    }
  }, [visitingPatientsOnDate]);

  const handleClearPatient = () => {
    setSelectedPtNo('');
    setSelectedPatientId('');
    setEditingSummarySlno(null);
    setOverallSummaryText('');
  };

  // Handle Search button click
  const handleSearchByDate = () => {
    setAppliedDate(selectedDate);
    infoNofity(`Searching patient list for date: ${selectedDate}`);
  };

  // Save overall summary to database
  const handleSaveSummary = async () => {
    if (isSaving) return;
    if (!selectedPtNo) {
      warningNofity('Please select a patient before saving overall summary.');
      return;
    }

    if (!overallSummaryText.trim()) {
      errorNofity('Overall summary content cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        pt_no: selectedPtNo,
        assessment_date: appliedDate || selectedDate,
        overall_summary: overallSummaryText,
        created_by: EmpauthId(),
        edited_by: EmpauthId()
      };

      let res;
      if (editingSummarySlno) {
        res = await updateOverallSummaryApi(editingSummarySlno, payload);
      } else {
        res = await saveOverallSummaryApi(payload);
      }

      if (res && (res.success === 1 || res.status === 1)) {
        succesNofity(res.message || 'Therapy Overall Summary saved to database successfully!');
        if (res.data?.insertId) {
          setEditingSummarySlno(res.data.insertId);
        }
        refetchHistory();
        refetchAllSummaries();
      } else {
        errorNofity(res?.message || 'Failed to save Overall Summary.');
      }
    } catch (err) {
      console.error('Error saving overall summary:', err);
      errorNofity('Error communicating with backend server.');
    } finally {
      setIsSaving(false);
    }
  };

  // Open Print Modal for a patient
  const handlePrintPatientReport = (patientObj) => {
    handleSelectPatient(patientObj);
    setPrintModalOpen(true);
  };

  // Compile detailed clinical note for selected patient for left column
  const selectedPatientAssessmentNotes = useMemo(() => {
    if (!selectedPtNo) return null;
    const ptNo = String(selectedPtNo).trim();

    const cForm = allClinical.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo || a.patient_mrd_no));
    const dForm = allDev.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    const lForm = allLest.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    const tForm = allTdsc.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    const denForm = allDenver.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    const mForm = allMChat.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    const vForm = allVsms.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    const tabForm = allTabc.find(a => matchesPtNo(ptNo, a.pt_no || a.mrdNo));
    const flwForm = devFollowUps.filter(a => matchesPtNo(ptNo, a.pt_no));
    const gForm = growthRecords.filter(g => matchesPtNo(ptNo, g.pt_no));

    return [
      {
        id: 1,
        title: 'Initial Clinical Assessment',
        icon: <MedicalServices color="primary" />,
        conducted: !!cForm,
        details: cForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>Chief Complaints:</b> {cForm.chief_complaints || cForm.chiefComplaints || 'N/A'}</Typography>
            <Typography level="body-sm"><b>Clinical Findings:</b> {cForm.examination_findings || cForm.clinicalFindings || 'N/A'}</Typography>
            <Typography level="body-sm"><b>Impressions:</b> {cForm.impressions || cForm.diagnosis || 'N/A'}</Typography>
            <Typography level="body-sm"><b>Action Plan:</b> {cForm.treatment_plan || cForm.actionPlan || 'N/A'}</Typography>
          </Box>
        ) : 'Not conducted'
      },
      {
        id: 2,
        title: 'Developmental Assessment Form',
        icon: <Psychology color="primary" />,
        conducted: !!dForm,
        details: dForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>DQ Score:</b> {dForm.dqScore || dForm.dq || 'N/A'}</Typography>
            <Typography level="body-sm"><b>Gross Motor:</b> {dForm.gross_motor_age || 'N/A'} | <b>Fine Motor:</b> {dForm.fine_motor_age || 'N/A'}</Typography>
            <Typography level="body-sm"><b>Language:</b> {dForm.language_expressive_age || 'N/A'} | <b>Personal-Social:</b> {dForm.personal_social_age || 'N/A'}</Typography>
            <Typography level="body-sm"><b>Impression:</b> {dForm.impressions || dForm.impression || 'Completed'}</Typography>
          </Box>
        ) : 'Not conducted'
      },
      {
        id: 3,
        title: 'LEST (Language Evaluation Scale Trivandrum)',
        icon: <FactCheck color="primary" />,
        conducted: !!lForm,
        details: lForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>Screening Result:</b> {lForm.overall_status || lForm.overallStatus || lForm.result || 'Completed'}</Typography>
            <Typography level="body-sm"><b>Milestones:</b> {lForm.language_milestones || lForm.languageMilestones || 'Recorded'}</Typography>
            <Typography level="body-sm"><b>Delay Finding:</b> {lForm.has_delay || lForm.hasDelay ? 'Yes (Delay Present)' : 'No (Normal)'}</Typography>
          </Box>
        ) : 'Not conducted'
      },
      {
        id: 4,
        title: 'TDSC (Trivandrum Developmental Screening Chart)',
        icon: <FactCheck color="primary" />,
        conducted: !!tForm,
        details: tForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>Result:</b> {tForm.overall_status || tForm.overallStatus || tForm.result || 'Completed'}</Typography>
            <Typography level="body-sm"><b>Score:</b> {tForm.milestone_score || tForm.score || 'Recorded'}</Typography>
          </Box>
        ) : 'Not conducted'
      },
      {
        id: 5,
        title: 'Denver II Developmental Screening',
        icon: <FactCheck color="primary" />,
        conducted: !!denForm,
        details: denForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>Personal-Social:</b> {denForm.personal_social_result || denForm.personalSocialResult || 'Normal'}</Typography>
            <Typography level="body-sm"><b>Fine Motor:</b> {denForm.fine_motor_result || denForm.fineMotorResult || 'Normal'}</Typography>
            <Typography level="body-sm"><b>Language:</b> {denForm.language_result || denForm.languageResult || 'Normal'}</Typography>
            <Typography level="body-sm"><b>Gross Motor:</b> {denForm.gross_motor_result || denForm.grossMotorResult || 'Normal'}</Typography>
          </Box>
        ) : 'Not conducted'
      },
      {
        id: 6,
        title: 'M-CHAT-R/F Autism Screening',
        icon: <FactCheck color="primary" />,
        conducted: !!mForm,
        details: mForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>Score:</b> {mForm.total_score !== undefined ? mForm.total_score : mForm.totalScore}</Typography>
            <Typography level="body-sm"><b>Risk Level:</b> {mForm.risk_level || mForm.riskLevel || 'Low Risk'}</Typography>
          </Box>
        ) : 'Not conducted'
      },
      {
        id: 7,
        title: 'VSMS (Vineland Social Maturity Scale)',
        icon: <FactCheck color="primary" />,
        conducted: !!vForm,
        details: vForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>Social Age:</b> {vForm.sa_months || vForm.saMonths || vForm.socialAge} months</Typography>
            <Typography level="body-sm"><b>Social Quotient:</b> {vForm.social_quotient || vForm.sq}</Typography>
          </Box>
        ) : 'Not conducted'
      },
      {
        id: 8,
        title: 'TABC (Trivandrum Autism Behavior Checklist)',
        icon: <FactCheck color="primary" />,
        conducted: !!tabForm,
        details: tabForm ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>Total Score:</b> {tabForm.total_score !== undefined ? tabForm.total_score : tabForm.totalScore}</Typography>
            <Typography level="body-sm"><b>Severity:</b> {tabForm.severity || tabForm.result || 'Low Risk'}</Typography>
          </Box>
        ) : 'Not conducted'
      },
      {
        id: 9,
        title: 'Growth Charts & Anthropometrics',
        icon: <ShowChart color="primary" />,
        conducted: gForm.length > 0,
        details: gForm.length > 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-sm"><b>Head Circumference:</b> {gForm[gForm.length - 1].head_circumference_cm ? `${gForm[gForm.length - 1].head_circumference_cm} cm` : 'N/A'}</Typography>
            <Typography level="body-sm"><b>Height:</b> {gForm[gForm.length - 1].height_cm ? `${gForm[gForm.length - 1].height_cm} cm` : 'N/A'} | <b>Weight:</b> {gForm[gForm.length - 1].weight_kg ? `${gForm[gForm.length - 1].weight_kg} kg` : 'N/A'}</Typography>
          </Box>
        ) : 'Not conducted'
      }
    ];
  }, [selectedPtNo, allClinical, allDev, allLest, allTdsc, allDenver, allMChat, allVsms, allTabc, devFollowUps, growthRecords]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pb: 4 }}>

      {/* Header Banner */}
      <Sheet
        variant="solid"
        color="primary"
        invertedColors
        sx={{
          p: { xs: 1.5, sm: 2, md: 2.5 },
          borderRadius: 'xl',
          background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 50%, #0F172A 100%)',
          boxShadow: 'md'
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', width: 48, height: 48, borderRadius: 'lg' }}>
              <FactCheck sx={{ fontSize: 28, color: '#FFFFFF' }} />
            </Avatar>
            <Box>
              <Typography level="h4" sx={{ fontWeight: 800, color: '#FFFFFF' }}>
                Therapy Overall Assessment Summary
              </Typography>
              <Typography level="body-sm" sx={{ opacity: 0.9, color: '#E2E8F0' }}>
                Travancore Medical College Hospital — Developmental Paediatrics Division
              </Typography>
            </Box>
          </Box>
        </Box>
      </Sheet>

      {/* Top Assessment Date Field & Search Button */}
      <Card variant="outlined" sx={{ p: 2, borderRadius: 'xl', boxShadow: 'sm' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <FormLabel sx={{ fontWeight: 800, color: 'primary.main', fontSize: '0.95rem', minWidth: 140 }}>
            Assessment Date:
          </FormLabel>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1, maxWidth: 450 }}>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              sx={{ borderRadius: 'md', fontWeight: 700, flexGrow: 1 }}
            />

            <Button
              variant="solid"
              color="primary"
              startDecorator={<Search />}
              onClick={handleSearchByDate}
              sx={{ borderRadius: 'md', fontWeight: 800, px: 3 }}
            >
              Search
            </Button>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, ml: 'auto' }}>
            <Typography level="body-sm" sx={{ fontWeight: 700 }}>
              Patients on {appliedDate}: <Chip color="primary" variant="solid">{visitingPatientsOnDate.length}</Chip>
            </Typography>

            <Button
              size="sm"
              variant="outlined"
              color="neutral"
              startDecorator={<Refresh />}
              onClick={() => {
                const today = new Date().toISOString().split('T')[0];
                setSelectedDate(today);
                setAppliedDate(today);
              }}
            >
              Today
            </Button>
          </Box>
        </Box>
      </Card>

      {/* Main Content Area: Split 2 Columns (Left: Selected Patient Summary | Right: Patient List) */}
      <Grid container spacing={2.5}>

        {/* Left Column: Selected Patient Summary (Clinical note for all Assessment) */}
        <Grid xs={12} md={7} lg={7.5}>
          <Card
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 'xl',
              height: '100%',
              minHeight: 480,
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'background.surface',
              boxShadow: 'sm'
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box>
                <Typography level="title-lg" sx={{ fontWeight: 800, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                  Selected Patient Summary
                </Typography>
                <Typography level="body-xs" color="neutral" sx={{ fontStyle: 'italic', fontWeight: 600 }}>
                  Clinical note for all Assessment
                </Typography>
              </Box>

              {selectedPatient && (
                <Chip color="primary" variant="soft" size="md" startDecorator={<Person />}>
                  MRD: <b>{selectedPtNo}</b>
                </Chip>
              )}
            </Box>

            <Divider sx={{ mb: 2 }} />

            {!selectedPtNo ? (
              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 6 }}>
                <Alert color="info" variant="soft" sx={{ p: 3, borderRadius: 'lg', maxWidth: 450, textAlign: 'center' }}>
                  <Typography level="title-sm" sx={{ fontWeight: 700, mb: 0.5 }}>
                    No Patient Selected
                  </Typography>
                  <Typography level="body-xs">
                    Please select a patient from the <b>Patient List</b> on the right side to view all assessment notes and generate the overall summary.
                  </Typography>
                </Alert>
              </Box>
            ) : (
              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Active Patient Details Header */}
                <Box sx={{ p: 1.5, borderRadius: 'lg', bgcolor: 'primary.softBg', border: '1px solid rgba(15, 118, 110, 0.2)' }}>
                  <Typography level="title-md" sx={{ fontWeight: 800 }}>
                    👤 {selectedPatient?.ptc_ptname || selectedPatient?.name || `Patient (${selectedPtNo})`}
                  </Typography>
                  <Typography level="body-xs" color="neutral">
                    MRD: <b>{selectedPtNo}</b> | DOB: <b>{selectedPatient?.ptd_dob ? new Date(selectedPatient.ptd_dob).toISOString().split('T')[0] : (selectedPatient?.dob || 'N/A')}</b>{selectedPatient?.edd ? ` | EDD: ${new Date(selectedPatient.edd).toISOString().split('T')[0]}` : ''} | Age: <b>{selectedPatientAgeDisplay}</b> | Gender: {selectedPatient?.ptc_sex === 'M' || selectedPatient?.gender === 'Male' ? 'Male 👦' : 'Female 👧'}
                  </Typography>
                </Box>

                {/* Structured Clinical Notes for all Assessments list */}
                <Box sx={{ maxHeight: 420, overflowY: 'auto', pr: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {selectedPatientAssessmentNotes?.map((item) => (
                    <Box
                      key={item.id}
                      sx={{
                        p: 1.5,
                        borderRadius: 'lg',
                        border: '1px solid',
                        borderColor: item.conducted ? 'primary.outlinedBorder' : 'neutral.outlinedBorder',
                        bgcolor: item.conducted ? '#FAFDFD' : 'background.level1'
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {item.icon}
                          <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                            {item.id}. {item.title}
                          </Typography>
                        </Box>
                        <Chip
                          size="xs"
                          variant={item.conducted ? 'solid' : 'soft'}
                          color={item.conducted ? 'success' : 'neutral'}
                        >
                          {item.conducted ? 'Conducted' : 'Not Conducted'}
                        </Chip>
                      </Box>

                      {item.conducted ? (
                        <Box sx={{ pl: 3.5 }}>{item.details}</Box>
                      ) : (
                        <Typography level="body-xs" color="neutral" sx={{ pl: 3.5, fontStyle: 'italic' }}>
                          Assessment was not conducted.
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </Card>
        </Grid>

        {/* Right Column: Patient List (Scrollable, Edit & Print buttons, Color indicator when saved to DB) */}
        <Grid xs={12} md={5} lg={4.5}>
          <Card
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 'xl',
              height: '100%',
              minHeight: 480,
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'background.surface',
              boxShadow: 'sm'
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography level="title-lg" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Patient List
              </Typography>
              <Chip color="primary" variant="solid" size="sm">
                {visitingPatientsOnDate.length} Patients
              </Chip>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {/* Scrollable Patient List Container */}
            {visitingPatientsOnDate.length === 0 ? (
              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                <Alert color="neutral" variant="soft" size="sm" sx={{ textCenter: 'center', width: '100%' }}>
                  No patient visits recorded for {appliedDate}.
                </Alert>
                <Typography level="body-xs" color="neutral" sx={{ mt: 1.5, textAlign: 'center' }}>
                  Or select patient manually:
                </Typography>
                <Box sx={{ width: '100%', mt: 1 }}>
                  <SelectPatientRecord
                    selectedPtNo={selectedPtNo}
                    selectedPatientId={selectedPatientId}
                    onSelectPatient={handleSelectPatient}
                    onClear={handleClearPatient}
                  />
                </Box>
              </Box>
            ) : (
              <Box
                sx={{
                  maxHeight: 440,
                  overflowY: 'auto',
                  pr: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  '&::-webkit-scrollbar': { width: '6px' },
                  '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0,0,0,0.15)', borderRadius: '4px' }
                }}
              >
                {visitingPatientsOnDate.map((patient, index) => {
                  const ptNo = String(patient.pt_no).trim();
                  const isSelected = matchesPtNo(selectedPtNo, ptNo);
                  const savedSummary = getSavedSummaryForPatient(ptNo);
                  const isSaved = !!savedSummary;

                  return (
                    <Box
                      key={patient.patient_id || patient.pt_no || index}
                      onClick={() => handleSelectPatient(patient)}
                      sx={{
                        p: 1.75,
                        borderRadius: 'lg',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        border: '2px solid',
                        borderColor: isSelected
                          ? 'primary.main'
                          : isSaved
                            ? '#2e7d32'
                            : 'rgba(0,0,0,0.1)',
                        bgcolor: isSaved
                          ? (isSelected ? '#e8f5e9' : 'rgba(237, 247, 237, 0.85)')
                          : (isSelected ? 'primary.softBg' : 'background.surface'),
                        boxShadow: isSelected ? 'sm' : 'none',
                        '&:hover': {
                          borderColor: isSelected ? 'primary.main' : '#0D9488',
                          transform: 'translateY(-1px)'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Typography level="title-sm" sx={{ fontWeight: 800, minWidth: 20 }}>
                            {index + 1}.
                          </Typography>
                          <Box>
                            <Typography level="title-sm" sx={{ fontWeight: 800, color: isSaved ? '#1b5e20' : 'text.primary' }}>
                              {patient.ptc_ptname || patient.name || `Patient (${ptNo})`}
                            </Typography>
                            <Typography level="body-xs" color="neutral">
                              MRD: <b>{ptNo}</b>
                            </Typography>
                          </Box>
                        </Box>

                        {/* Action buttons: Edit & Print */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <Tooltip title="Edit Patient Summary">
                            <IconButton
                              size="sm"
                              variant={isSelected ? 'solid' : 'soft'}
                              color="primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectPatient(patient);
                              }}
                            >
                              <Edit sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Print Patient Summary Report">
                            <IconButton
                              size="sm"
                              variant="soft"
                              color="success"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePrintPatientReport(patient);
                              }}
                            >
                              <Print sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>

                      {/* Saved to database badge color indicator */}
                      {isSaved && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1, pt: 0.75, borderTop: '1px dashed rgba(46,125,50,0.3)' }}>
                          <BookmarkAdded sx={{ fontSize: 16, color: '#2e7d32' }} />
                          <Typography level="body-xs" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                            ✓ Saved to Database (Printable & Editable)
                          </Typography>
                        </Box>
                      )}

                      {isSelected && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                          <ArrowForward sx={{ fontSize: 14, color: 'primary.main' }} />
                          <Typography level="body-xs" color="primary" sx={{ fontWeight: 700 }}>
                            Active Selected Patient
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Box>
            )}
          </Card>
        </Grid>

      </Grid>

      {/* Bottom Field: Generate Overall Summary (Automatically on the basis of Patient Summary above) */}
      <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1.5 }}>
          <Box>
            <Typography level="title-lg" sx={{ fontWeight: 800, color: 'primary.main' }}>
              Generate overall summary
            </Typography>
            <Typography level="body-xs" color="neutral" sx={{ fontStyle: 'italic', fontWeight: 600 }}>
              (Automatically on the basis of Patient Summary that above give)
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <Button
              size="sm"
              variant="soft"
              color="success"
              startDecorator={<BookmarkAdded />}
              onClick={() => {
                const recText = `OVERALL RECOMMENDATIONS & CARE PLAN:\n1. Multi-disciplinary therapy initiation as indicated by assessments.\n2. Developmental monitoring every 3 to 6 months.`;
                if (!overallSummaryText.trim()) {
                  setOverallSummaryText(recText);
                } else if (!overallSummaryText.includes('OVERALL RECOMMENDATIONS & CARE PLAN')) {
                  setOverallSummaryText((prev) => prev + `\n\n` + recText);
                } else {
                  infoNofity('Overall recommendations & care plan already present in summary.');
                }
              }}
              sx={{ fontWeight: 700 }}
            >
              📋 Add Recommendations & Care Plan
            </Button>

            <Button
              size="sm"
              variant="soft"
              color="primary"
              startDecorator={<AutoAwesome />}
              onClick={() => {
                if (selectedPtNo) {
                  const compiled = compilePatientSummaryText(selectedPtNo, appliedDate);
                  setOverallSummaryText(compiled);
                  succesNofity('Auto-generated overall summary from patient assessments!');
                } else {
                  infoNofity('Please select a patient first.');
                }
              }}
              sx={{ fontWeight: 700 }}
            >
              ⚡ Re-Generate Summary
            </Button>

            <Button
              size="sm"
              variant="soft"
              color="neutral"
              startDecorator={<Refresh />}
              onClick={() => setOverallSummaryText('')}
            >
              Clear
            </Button>
          </Box>
        </Box>

        <Textarea
          minRows={10}
          maxRows={22}
          placeholder="Select a patient from the Patient List to automatically generate and edit the overall assessment summary..."
          value={overallSummaryText}
          onChange={(e) => setOverallSummaryText(e.target.value)}
          sx={{
            fontFamily: 'monospace, monospace',
            fontSize: '0.88rem',
            lineHeight: 1.6,
            p: 2,
            borderRadius: 'lg',
            border: '1px solid rgba(0,0,0,0.15)',
            bgcolor: 'background.surface',
            mb: 2.5
          }}
        />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {editingSummarySlno ? (
              <Chip color="warning" variant="soft" size="md">
                Updating Record #{editingSummarySlno}
              </Chip>
            ) : (
              <Chip color="info" variant="soft" size="md">
                New Record Entry
              </Chip>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              color="primary"
              startDecorator={<Print />}
              onClick={() => setPrintModalOpen(true)}
              disabled={!overallSummaryText}
            >
              Print Summary
            </Button>

            <Button
              variant="solid"
              color="primary"
              size="lg"
              startDecorator={<Save />}
              loading={isSaving}
              disabled={isSaving}
              onClick={handleSaveSummary}
              sx={{ borderRadius: 'md', fontWeight: 800, px: 4 }}
            >
              {editingSummarySlno ? 'Add to Clinical Record(Update)' : 'Add to Clinical Record'}
            </Button>
          </Box>
        </Box>
      </Card>

      {/* Printable Report Modal */}
      <Modal open={printModalOpen} onClose={() => setPrintModalOpen(false)}>
        <ModalDialog sx={{ width: '90vw', maxWidth: 800, borderRadius: 'xl', p: 4 }}>
          <ModalClose />
          <Typography level="h4" sx={{ fontWeight: 800, mb: 2 }}>
            Therapy Overall Assessment Summary Report
          </Typography>

          <Box
            sx={{
              p: 3,
              border: '1px solid #cbd5e1',
              borderRadius: 'lg',
              bgcolor: '#fff',
              color: '#000',
              fontFamily: 'monospace, monospace',
              whiteSpace: 'pre-wrap',
              maxHeight: 500,
              overflowY: 'auto',
              fontSize: '0.85rem'
            }}
          >
            {overallSummaryText || 'No summary compiled yet.'}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
            <Button variant="outlined" color="neutral" onClick={() => setPrintModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="solid"
              color="primary"
              startDecorator={<Print />}
              onClick={() => {
                const win = window.open('', '_blank');
                win.document.write(`
                  <html>
                    <head>
                      <title>Overall Assessment Summary - ${selectedPtNo}</title>
                      <style>
                        body { font-family: monospace; padding: 20px; white-space: pre-wrap; font-size: 13px; line-height: 1.5; }
                      </style>
                    </head>
                    <body>${overallSummaryText.replace(/</g, '&lt;')}</body>
                  </html>
                `);
                win.document.close();
                win.print();
              }}
            >
              Print Document
            </Button>
          </Box>
        </ModalDialog>
      </Modal>

    </Box>
  );
}
