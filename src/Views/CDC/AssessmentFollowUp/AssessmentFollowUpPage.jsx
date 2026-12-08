import React, { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Box, Sheet, Typography, Button, Input, Select, Option, Table, Card,
  IconButton, Chip, Divider, Tooltip, RadioGroup, Radio, Avatar
} from '@mui/joy';
import {
  Save, Print, AddCircleOutline, Delete, History, EditNote,
  Search, Person, CalendarMonth, Assignment, CheckCircle, Lock
} from '@mui/icons-material';

import { useCDC } from '../CDCContext';
import { infoNofity, warningNofity, succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import {
  saveDevFollowUpApi, updateDevFollowUpApi, useDevFollowUpHistory, useDoctorEmployees
} from '../../../commonApi/commonApi';
import DoctorEmployeeSelect from '../Masters/DoctorEmployeeSelect';
import AssessmentFollowUpPrintModal from './components/AssessmentFollowUpPrintModal';
import SelectPatientRecord from '../components/SelectPatientRecord';
import {
  getTodayDateStr, formatDateToISO, isPatientUnder2Years,
  getAppropriateAssessmentAge, validateDobAndEdd
} from '../utils/patientUtils';

const INITIAL_VISIT_STATE = {
  date: getTodayDateStr(),
  correctedAgeMos: '',
  weightKg: '',
  headCircumferenceCm: '',
  lengthCm: '',
  headControlGr: '',
  sittingGr: '',
  standingGr: '',
  tdsc: 'Normal',
  addAngle: '',
  heelToEar: '',
  popAngle: '',
  dorsiflexion: '',
  scarfSign: '',
  personalSocial: '',
  fineMotor: '',
  language: '',
  grossMotor: '',
  impression: ''
};

export default function AssessmentFollowUpPage() {
  const {
    patients = [],
    submittedFollowUpAssessments = [],
    saveFollowUpForm,
    submittedDenverAssessments = [],
    submittedTdscAssessments = [],
    submittedDevAssessments = []
  } = useCDC();

  const queryClient = useQueryClient();
  const { data: dbFollowUpHistory = [] } = useDevFollowUpHistory();
  const { data: doctorEmpList = [] } = useDoctorEmployees();

  const [activeTab, setActiveTab] = useState(0); // 0: Form Entry, 1: Submissions History
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Demographics State
  const [demographics, setDemographics] = useState({
    patientId: '',
    name: '',
    edd: '',
    date: getTodayDateStr(),
    dob: '',
    ageYears: '',
    ageMonths: '',
    mrdNo: '',
    gender: '',
    informant: '',
    birthWeight: '',
    birthHc: '',
    gestationalAge: '',
    em_id: null,
    examinerName: '',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  // Resolve selected employee ID from demographics.em_id or match from examinerName for existing records
  const selectedEmId = useMemo(() => {
    if (demographics.em_id) {
      const match = doctorEmpList.find(e => Number(e.em_id) === Number(demographics.em_id));
      return match ? match.em_id : demographics.em_id;
    }
    if (demographics.examinerName) {
      const match = doctorEmpList.find(
        e => e.em_name?.trim().toLowerCase() === demographics.examinerName?.trim().toLowerCase()
      );
      return match ? match.em_id : null;
    }
    return null;
  }, [demographics.em_id, demographics.examinerName, doctorEmpList]);

  // Visit Records List State (Default 1 initial visit column)
  const [visits, setVisits] = useState([
    {
      ...INITIAL_VISIT_STATE,
      date: new Date().toISOString().split('T')[0]
    }
  ]);

  // Handler for selecting patient from search component
  const handleSelectPatientFromSearch = (patientId, patientData) => {
    setSelectedPatientId(patientId);
    if (patientData) {
      const dobStr = formatDateToISO(patientData.ptd_dob || patientData.dob);
      const eddStr = formatDateToISO(patientData.edd || patientData.ptd_edd || patientData.expected_delivery_date);
      const rawSex = patientData.ptc_sex || patientData.gender || '';
      const sex = (!rawSex) ? 'Male' :
        (String(rawSex).toUpperCase() === 'M' || String(rawSex).toUpperCase() === 'MALE' || String(rawSex) === '1') ? 'Male' :
          (String(rawSex).toUpperCase() === 'F' || String(rawSex).toUpperCase() === 'FEMALE' || String(rawSex) === '2') ? 'Female' : rawSex;
      const yearage = patientData.ptn_yearage !== undefined && patientData.ptn_yearage !== null ? String(patientData.ptn_yearage) : String(patientData.ageYears || '');
      const monthage = patientData.ptn_monthage !== undefined && patientData.ptn_monthage !== null ? String(patientData.ptn_monthage) : String(patientData.ageMonths || '');

      const appropriate = getAppropriateAssessmentAge({
        dob: dobStr,
        edd: eddStr,
        ageYears: yearage,
        ageMonths: monthage,
        assessmentDate: visits[0]?.date || getTodayDateStr()
      });

      setDemographics(prev => ({
        ...prev,
        patientId: patientData.patient_id || patientData.id || patientId,
        name: patientData.ptc_ptname || patientData.name || '',
        mrdNo: patientData.pt_no || patientData.mrdNo || '',
        dob: dobStr,
        edd: eddStr,
        ageYears: appropriate.years !== undefined ? String(appropriate.years) : yearage,
        ageMonths: appropriate.months !== undefined ? String(appropriate.months) : monthage,
        gender: sex,
        informant: patientData.informant || 'Mother',
        referredBy: patientData.doctorName || patientData.referredBy || ''
      }));

      // Auto-suggest calculated age for visits without one:
      // EDD is used for patients under 2 years, DOB is used for patients aged 2 years and above
      setVisits(prev => prev.map((v, idx) => {
        if (idx === 0 && !v.correctedAgeMos) {
          return { ...v, correctedAgeMos: String(appropriate.totalMonths) };
        }
        return v;
      }));

      infoNofity(`Loaded demographics for ${patientData.ptc_ptname || patientData.name || 'patient'}`);
    }
  };

  // Add visit column
  const handleAddVisitColumn = () => {
    const newDate = new Date().toISOString().split('T')[0];
    const appropriate = getAppropriateAssessmentAge({
      dob: demographics.dob,
      edd: demographics.edd,
      ageYears: demographics.ageYears,
      ageMonths: demographics.ageMonths,
      assessmentDate: newDate
    });
    const autoCorrected = (appropriate.isUnder2 && demographics.edd) ? String(appropriate.totalMonths) : '';

    setVisits(prev => [
      ...prev,
      {
        ...INITIAL_VISIT_STATE,
        date: newDate,
        correctedAgeMos: autoCorrected
      }
    ]);
  };

  // Remove visit column
  const handleRemoveVisitColumn = (index) => {
    if (visits.length <= 1) return;
    setVisits(prev => prev.filter((_, idx) => idx !== index));
  };

  // Field change handler for visits
  const handleVisitFieldChange = (index, field, value) => {
    setVisits(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      if (field === 'date' && demographics.edd) {
        const appropriate = getAppropriateAssessmentAge({
          dob: demographics.dob,
          edd: demographics.edd,
          ageYears: demographics.ageYears,
          ageMonths: demographics.ageMonths,
          assessmentDate: value
        });
        if (appropriate.isUnder2 && demographics.edd && !updated[index].correctedAgeMos) {
          updated[index].correctedAgeMos = String(appropriate.totalMonths);
        }
      }
      return updated;
    });
  };

  // Save the follow-up form with API integration & React Query invalidation
  const handleSaveForm = async () => {
    if (isSubmitting) return;

    if (!demographics.name || !demographics.mrdNo) {
      warningNofity('Please select a patient and add at least one follow-up visit before saving.');
      return;
    }

    const dateVal = validateDobAndEdd({
      dob: demographics.dob,
      edd: demographics.edd,
      ageYears: demographics.ageYears,
      ageMonths: demographics.ageMonths,
      assessmentDate: demographics.date
    });
    if (!dateVal.isValid) {
      warningNofity(dateVal.error);
      return;
    }

    if (!demographics.examinerName && !demographics.em_id) {
      warningNofity('Examiner / Clinician Name is mandatory.');
      return;
    }

    const hasValidVisits = Array.isArray(visits) && visits.length > 0 && visits.some(v =>
      v.correctedAgeMos || v.weightKg || v.headCircumferenceCm || v.lengthCm ||
      v.headControlGr || v.sittingGr || v.standingGr || v.impression || v.addAngle ||
      v.heelToEar || v.popAngle || v.dorsiflexion || v.scarfSign || v.personalSocial ||
      v.fineMotor || v.language || v.grossMotor
    );

    if (!hasValidVisits) {
      warningNofity('Please select a patient and add at least one follow-up visit before saving.');
      return;
    }

    const payload = {
      ...demographics,
      pt_no: demographics.mrdNo,
      patient_name: demographics.name,
      created_by: EmpauthId(),
      edited_by: EmpauthId(),
      visits
    };

    try {
      setIsSubmitting(true);
      let res;
      if (demographics.followup_id) {
        res = await updateDevFollowUpApi(demographics.followup_id, payload);
      } else {
        res = await saveDevFollowUpApi(payload);
      }

      if (res && (res.success === 1 || res.status === 1)) {
        const returnedId = res.followup_id || (res.data && res.data.followup_id);
        if (returnedId) {
          setDemographics(prev => ({ ...prev, followup_id: returnedId }));
        }
        queryClient.invalidateQueries(['devFollowUpHistory']);
        succesNofity(res.message || 'Development Assessment Follow-Up Form saved successfully!');
        saveFollowUpForm({ ...payload, followup_id: returnedId || demographics.followup_id });
      } else {
        errorNofity(res?.message || 'Failed to save Development Assessment Follow-Up Form details.');
      }
    } catch (err) {
      console.error('API save error:', err);
      errorNofity(err.response?.data?.message || err.message || 'Error saving Development Assessment Follow-Up Form.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Combine DB & Local Submissions seamlessly using useMemo (no useEffect re-render loops)
  const allSubmissions = useMemo(() => {
    const combined = [...submittedFollowUpAssessments, ...(dbFollowUpHistory || [])];
    const uniqueMap = new Map();
    combined.forEach(item => {
      const key = item.followup_id || item.id || `${item.mrdNo || item.pt_no}_${item.date}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, item);
      }
    });
    return Array.from(uniqueMap.values());
  }, [submittedFollowUpAssessments, dbFollowUpHistory]);

  // Filtered submissions history for tab 2
  const filteredSubmissions = useMemo(() => {
    if (!historySearchTerm) return allSubmissions;
    const q = historySearchTerm.toLowerCase();
    return allSubmissions.filter(item =>
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.patient_name && item.patient_name.toLowerCase().includes(q)) ||
      (item.mrdNo && item.mrdNo.toLowerCase().includes(q)) ||
      (item.pt_no && item.pt_no.toLowerCase().includes(q))
    );
  }, [allSubmissions, historySearchTerm]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pb: 4 }}>
      {/* Sticky Top Header Banner (Matching Developmental Assessment Form Reference) */}
      <Box
        sx={{
          position: 'sticky',
          top: { xs: -8, sm: -12, md: -16 },
          zIndex: 100,
          bgcolor: 'background.appBody',
          pt: { xs: 1, sm: 1.5, md: 2 },
          mt: { xs: -1, sm: -1.5, md: -2 },
          pb: 0.5
        }}
      >
        <Sheet
          variant="solid"
          color="primary"
          invertedColors
          sx={{
            p: { xs: 1.25, sm: 1.5, md: 2, lg: 2.25, xl: 2.5 },
            borderRadius: 'xl',
            background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 50%, #1E3A8A 100%)',
            boxShadow: 'md'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
            {/* Left: Avatar + Title & Subtitle */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 } }}>
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, borderRadius: 'lg' }}>
                <Assignment sx={{ fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 }, color: '#FFFFFF' }} />
              </Avatar>
              <Box>
                <Typography level="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' }, lineHeight: 1.2 }}>
                  Development Assessment Follow-Up Form
                </Typography>
                <Typography level="body-xs" sx={{ opacity: 0.9, color: '#E2E8F0', mt: 0.2, fontSize: { xs: '0.72rem', sm: '0.78rem', md: '0.82rem', lg: '0.88rem', xl: '0.92rem' } }}>
                  Date-wise longitudinal tracking of patient developmental assessments, tone angles, physical growth, and DDST domains.
                </Typography>
              </Box>
            </Box>

            {/* Right: Tab Switchers */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="sm"
                variant={activeTab === 0 ? 'solid' : 'soft'}
                color="primary"
                startDecorator={<EditNote />}
                onClick={() => setActiveTab(0)}
                sx={{
                  borderRadius: 'md',
                  fontWeight: 800,
                  px: 2,
                  bgcolor: activeTab === 0 ? '#FFFFFF' : 'rgba(255, 255, 255, 0.2)',
                  color: activeTab === 0 ? '#1E40AF' : '#FFFFFF',
                  '&:hover': {
                    bgcolor: activeTab === 0 ? '#F8FAFC' : 'rgba(255, 255, 255, 0.3)'
                  }
                }}
              >
                Follow-Up Matrix Form
              </Button>
              <Button
                size="sm"
                variant={activeTab === 1 ? 'solid' : 'soft'}
                color="primary"
                startDecorator={<History />}
                onClick={() => setActiveTab(1)}
                sx={{
                  borderRadius: 'md',
                  fontWeight: 800,
                  px: 2,
                  bgcolor: activeTab === 1 ? '#FFFFFF' : 'rgba(255, 255, 255, 0.2)',
                  color: activeTab === 1 ? '#1E40AF' : '#FFFFFF',
                  '&:hover': {
                    bgcolor: activeTab === 1 ? '#F8FAFC' : 'rgba(255, 255, 255, 0.3)'
                  }
                }}
              >
                Patient Follow-Up History ({submittedFollowUpAssessments.length})
              </Button>
            </Box>
          </Box>
        </Sheet>
      </Box>

      {/* Main Content Area */}
      {activeTab === 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

          {/* Patient Selector Card */}
          <Sheet
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 'xl',
              mb: 3,
              bgcolor: 'background.surface'
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
              <Typography level="title-md" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person color="primary" /> Patient Demographics & Baseline Info
              </Typography>
              {Boolean(selectedPatientId || demographics.patientId) && (
                <Chip color="neutral" variant="soft" size="sm" startDecorator={<Lock fontSize="small" />}>
                  Selected Patient Record (Baseline Locked — Matrix & Sign-off Editable)
                </Chip>
              )}
            </Box>

            {/* Common Select Patient Record Component (Searches therapy_patient DB & Patients List) */}
            <Box sx={{ mb: 2.5 }}>
              <SelectPatientRecord
                selectedPatientId={selectedPatientId}
                onSelectPatient={(pt) => {
                  const ptId = pt.patient_id || pt.id || pt.pt_no;
                  handleSelectPatientFromSearch(ptId, pt);
                }}
                onClear={() => {
                  setSelectedPatientId('');
                  setDemographics({
                    patientId: '',
                    name: '',
                    edd: '',
                    date: new Date().toISOString().split('T')[0],
                    dob: '',
                    ageYears: '',
                    ageMonths: '',
                    mrdNo: '',
                    gender: '',
                    informant: '',
                    birthWeight: '',
                    birthHc: '',
                    gestationalAge: '',
                    em_id: null,
                    examinerName: '',
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  });
                  setVisits([{ ...INITIAL_VISIT_STATE, date: new Date().toISOString().split('T')[0] }]);
                }}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 2, mb: 2 }}>

              {/* Patient Name */}
              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Patient Name</Typography>
                <Input
                  disabled={Boolean(selectedPatientId || demographics.patientId)}
                  value={demographics.name}
                  onChange={(e) => setDemographics({ ...demographics, name: e.target.value })}
                  placeholder="Patient Name"
                />
              </Box>

              {/* MRD No. */}
              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>MRD No.</Typography>
                <Input
                  disabled={Boolean(selectedPatientId || demographics.patientId)}
                  value={demographics.mrdNo}
                  onChange={(e) => setDemographics({ ...demographics, mrdNo: e.target.value })}
                  placeholder="e.g. P-00081198"
                />
              </Box>

              {/* DOB */}
              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>DOB</Typography>
                <Input
                  type="date"
                  value={demographics.dob || ''}
                  readOnly
                  slotProps={{ input: { readOnly: true } }}
                  sx={{
                    borderRadius: 'md',
                    bgcolor: 'background.level1',
                    cursor: 'default',
                    '& input': { cursor: 'default' }
                  }}
                />
              </Box>

              {/* EDD */}
              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>
                  EDD (Estimated Due Date) {isPatientUnder2Years({ ageYears: demographics.ageYears, ageMonths: demographics.ageMonths, dob: demographics.dob }) ? (
                    <Typography component="span" level="body-xs" color="primary" sx={{ fontWeight: 600 }}>(&lt; 2 yrs)</Typography>
                  ) : (
                    <Typography component="span" level="body-xs" color="neutral">(Optional)</Typography>
                  )}
                </Typography>
                <Input
                  type="date"
                  value={demographics.edd || ''}
                  readOnly
                  slotProps={{ input: { readOnly: true } }}
                  sx={{
                    borderRadius: 'md',
                    bgcolor: 'background.level1',
                    cursor: 'default',
                    '& input': { cursor: 'default' }
                  }}
                />
              </Box>

              {/* Form Creation Date */}
              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Form Date</Typography>
                <Input
                  type="date"
                  value={demographics.date}
                  onChange={(e) => setDemographics({ ...demographics, date: e.target.value })}
                />
              </Box>

              {/* Gender */}
              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Gender</Typography>
                <Select
                  disabled={Boolean(selectedPatientId || demographics.patientId)}
                  value={demographics.gender}
                  onChange={(_, val) => setDemographics({ ...demographics, gender: val })}
                >
                  <Option value="Male">Male</Option>
                  <Option value="Female">Female</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Box>

              {/* Informant */}
              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Informant</Typography>
                <Input
                  value={demographics.informant}
                  onChange={(e) => setDemographics({ ...demographics, informant: e.target.value })}
                  placeholder="e.g. Mother / Father"
                />
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Birth & Gestational Details Block */}
            <Typography level="body-xs" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'text.tertiary', mb: 1.5 }}>
              Birth & Gestational Parameters
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 2fr' }, gap: 2 }}>
              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Birth Weight (kg)</Typography>
                <Input
                  type="number"
                  step="0.1"
                  value={demographics.birthWeight}
                  onChange={(e) => setDemographics({ ...demographics, birthWeight: e.target.value })}
                  placeholder="e.g. 2.8"
                />
              </Box>

              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Birth HC (cm)</Typography>
                <Input
                  type="number"
                  step="0.1"
                  value={demographics.birthHc}
                  onChange={(e) => setDemographics({ ...demographics, birthHc: e.target.value })}
                  placeholder="e.g. 34.0"
                />
              </Box>

              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Gestational Age Classification</Typography>
                <RadioGroup
                  orientation="horizontal"
                  value={demographics.gestationalAge}
                  onChange={(e) => setDemographics({ ...demographics, gestationalAge: e.target.value })}
                  sx={{ gap: 2, pt: 0.5 }}
                >
                  <Radio value="Preterm" label="Preterm" color="warning" />
                  <Radio value="Late Preterm" label="Late Preterm" color="info" />
                  <Radio value="Term" label="Term" color="success" />
                </RadioGroup>
              </Box>
            </Box>
          </Sheet>

          {/* DATE-WISE LONGITUDINAL FOLLOW-UP MATRIX TABLE */}
          <Sheet
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 'xl',
              mb: 3,
              bgcolor: 'background.surface'
            }}
          >
            {/* Header banner stays static/fixed at top of card */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
              <Box>
                <Typography level="title-md" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarMonth color="primary" /> Assessment Follow-Up Matrix (Date-Wise)
                </Typography>
                <Typography level="body-xs" color="neutral">
                  Record assessment results for each visit date. Click "+ Add Assessment Visit Column" to append follow-up dates over time.
                </Typography>
              </Box>

              <Button
                variant="soft"
                color="primary"
                startDecorator={<AddCircleOutline />}
                onClick={handleAddVisitColumn}
              >
                Add Assessment Visit Column
              </Button>
            </Box>

            {/* Scroll Container for Table Grid Only */}
            <Box sx={{ overflowX: 'auto', width: '100%', borderRadius: 'lg' }}>
              <Table
                borderAxis="all"
                stripe="odd"
                sx={{
                  tableLayout: 'fixed',
                  minWidth: `${240 + visits.length * 180}px`,
                  '& th': { bgcolor: 'background.level2', fontWeight: 800, py: 1 },
                  '& td': { py: 0.75, px: 1 },
                  '& th:first-of-type': {
                    position: 'sticky',
                    left: 0,
                    zIndex: 3,
                    width: '240px',
                    minWidth: '240px',
                    bgcolor: 'background.level2',
                    boxShadow: '3px 0 6px -2px rgba(0,0,0,0.15)'
                  },
                  '& td:first-of-type': {
                    position: 'sticky',
                    left: 0,
                    zIndex: 2,
                    width: '240px',
                    minWidth: '240px',
                    bgcolor: 'background.surface',
                    boxShadow: '3px 0 6px -2px rgba(0,0,0,0.15)'
                  },
                  '& tr:nth-of-type(odd) td:first-of-type': {
                    bgcolor: 'background.level1'
                  }
                }}
              >
                <thead>
                  <tr>
                    <th style={{ width: '240px', minWidth: '240px' }}>Parameter / Assessment Domain</th>
                    {visits.map((v, idx) => (
                      <th key={idx} style={{ textAlign: 'center', width: '180px', minWidth: '180px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                          <Typography level="title-sm" sx={{ fontWeight: 800, color: 'primary.solidBg', whiteSpace: 'nowrap' }}>
                            Visit #{idx + 1}
                          </Typography>
                          {visits.length > 1 && (
                            <Tooltip title="Remove Visit Column" placement="top">
                              <IconButton size="sm" color="danger" variant="plain" onClick={() => handleRemoveVisitColumn(idx)}>
                                <Delete sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {/* 1. Date */}
                  <tr>
                    <td style={{ fontWeight: 800, bgcolor: 'background.level1' }}>Date (DD/MM/YYYY)</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          type="date"
                          size="sm"
                          value={v.date}
                          onChange={(e) => handleVisitFieldChange(idx, 'date', e.target.value)}
                          sx={{ fontWeight: 700 }}
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 2. Corrected age (mos.) */}
                  <tr>
                    <td style={{ fontWeight: 700 }}>Corrected age (mos.)</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.correctedAgeMos}
                          onChange={(e) => handleVisitFieldChange(idx, 'correctedAgeMos', e.target.value)}
                          placeholder="e.g. 6"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 3. Weight (kg) */}
                  <tr>
                    <td style={{ fontWeight: 700 }}>Weight (kg)</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          type="number"
                          step="0.1"
                          value={v.weightKg}
                          onChange={(e) => handleVisitFieldChange(idx, 'weightKg', e.target.value)}
                          placeholder="kg"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 4. Head Circumference (cm) */}
                  <tr>
                    <td style={{ fontWeight: 700 }}>Head Circumference (cm)</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          type="number"
                          step="0.1"
                          value={v.headCircumferenceCm}
                          onChange={(e) => handleVisitFieldChange(idx, 'headCircumferenceCm', e.target.value)}
                          placeholder="cm"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 5. Length (cm) */}
                  <tr>
                    <td style={{ fontWeight: 700 }}>Length (cm)</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          type="number"
                          step="0.1"
                          value={v.lengthCm}
                          onChange={(e) => handleVisitFieldChange(idx, 'lengthCm', e.target.value)}
                          placeholder="cm"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 6. Head Control.GR */}
                  <tr>
                    <td style={{ fontWeight: 700 }}>Head Control.GR</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.headControlGr}
                          onChange={(e) => handleVisitFieldChange(idx, 'headControlGr', e.target.value)}
                          placeholder="e.g. Complete / Partial"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 7. Sitting Gr. */}
                  <tr>
                    <td style={{ fontWeight: 700 }}>Sitting Gr.</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.sittingGr}
                          onChange={(e) => handleVisitFieldChange(idx, 'sittingGr', e.target.value)}
                          placeholder="e.g. Sits alone"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 8. Standing Gr. */}
                  <tr>
                    <td style={{ fontWeight: 700 }}>Standing Gr.</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.standingGr}
                          onChange={(e) => handleVisitFieldChange(idx, 'standingGr', e.target.value)}
                          placeholder="e.g. Weight bearing"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 9. TDSC */}
                  <tr>
                    <td style={{ fontWeight: 700 }}>TDSC (Trivandrum Screening)</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Select
                          size="sm"
                          value={v.tdsc}
                          onChange={(_, val) => handleVisitFieldChange(idx, 'tdsc', val)}
                        >
                          <Option value="Normal">Normal</Option>
                          <Option value="Delayed (>2 items)">Delayed (&gt;2 items)</Option>
                          <Option value="Suspect">Suspect</Option>
                        </Select>
                      </td>
                    ))}
                  </tr>

                  {/* --- AT ANGLES SECTION HEADER --- */}
                  <tr>
                    <td
                      colSpan={visits.length + 1}
                      style={{
                        bgcolor: '#e0f2fe',
                        color: '#0369a1',
                        fontWeight: 800,
                        fontSize: '0.8rem',
                        py: 1,
                        px: 2
                      }}
                    >
                      <Typography
                        level="title-xs"
                        sx={{
                          position: 'sticky',
                          left: '16px',
                          display: 'inline-block',
                          color: '#0369a1',
                          fontWeight: 900,
                          fontSize: '0.82rem',
                          letterSpacing: '0.5px'
                        }}
                      >
                        AT ANGLES (TONE & FLEXIBILITY EVALUATION)
                      </Typography>
                    </td>
                  </tr>

                  {/* 10. Add */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>Add (Adductor angle)</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.addAngle}
                          onChange={(e) => handleVisitFieldChange(idx, 'addAngle', e.target.value)}
                          placeholder="e.g. 40°"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 11. Heel to ear */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>Heel to ear</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.heelToEar}
                          onChange={(e) => handleVisitFieldChange(idx, 'heelToEar', e.target.value)}
                          placeholder="e.g. Normal"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 12. POP */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>POP (Popliteal angle)</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.popAngle}
                          onChange={(e) => handleVisitFieldChange(idx, 'popAngle', e.target.value)}
                          placeholder="e.g. 90°"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 13. Dorsiflexion */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>Dorsiflexion</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.dorsiflexion}
                          onChange={(e) => handleVisitFieldChange(idx, 'dorsiflexion', e.target.value)}
                          placeholder="e.g. 70°"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 14. Scarf sign */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>Scarf sign</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.scarfSign}
                          onChange={(e) => handleVisitFieldChange(idx, 'scarfSign', e.target.value)}
                          placeholder="e.g. Normal"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* --- DDST SECTION HEADER --- */}
                  <tr>
                    <td
                      colSpan={visits.length + 1}
                      style={{
                        bgcolor: '#fef3c7',
                        color: '#92400e',
                        fontWeight: 800,
                        fontSize: '0.8rem',
                        py: 1,
                        px: 2
                      }}
                    >
                      <Typography
                        level="title-xs"
                        sx={{
                          position: 'sticky',
                          left: '16px',
                          display: 'inline-block',
                          color: '#92400e',
                          fontWeight: 900,
                          fontSize: '0.82rem',
                          letterSpacing: '0.5px'
                        }}
                      >
                        DDST (DENVER DEVELOPMENTAL SCREENING TEST DOMAINS)
                      </Typography>
                    </td>
                  </tr>

                  {/* 15. Personal Social */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>Personal Social</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.personalSocial}
                          onChange={(e) => handleVisitFieldChange(idx, 'personalSocial', e.target.value)}
                          placeholder="e.g. Smiles / Waves"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 16. Fine motor */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>Fine motor</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.fineMotor}
                          onChange={(e) => handleVisitFieldChange(idx, 'fineMotor', e.target.value)}
                          placeholder="e.g. Pincer grasp"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 17. Language */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>Language</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.language}
                          onChange={(e) => handleVisitFieldChange(idx, 'language', e.target.value)}
                          placeholder="e.g. Vocalizes / 2 words"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 18. Gross Motor */}
                  <tr>
                    <td style={{ fontWeight: 600, pl: 2 }}>Gross Motor</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.grossMotor}
                          onChange={(e) => handleVisitFieldChange(idx, 'grossMotor', e.target.value)}
                          placeholder="e.g. Rolls / Pulls to stand"
                        />
                      </td>
                    ))}
                  </tr>

                  {/* 19. Impression */}
                  <tr>
                    <td style={{ fontWeight: 800, bgcolor: 'background.level1' }}>Impression</td>
                    {visits.map((v, idx) => (
                      <td key={idx}>
                        <Input
                          size="sm"
                          value={v.impression}
                          onChange={(e) => handleVisitFieldChange(idx, 'impression', e.target.value)}
                          placeholder="Clinical summary"
                        />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </Table>
            </Box>
          </Sheet>

          {/* Evaluator Sign-off Sheet */}
          <Sheet
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 'xl',
              mb: 3,
              bgcolor: 'background.surface'
            }}
          >
            <Typography level="title-md" sx={{ fontWeight: 800, mb: 2 }}>
              Clinician Sign-off & Document Controls
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr' }, gap: 2, alignItems: 'flex-start' }}>
              <Box>
                <DoctorEmployeeSelect
                  label="Examiner / Clinician Name"
                  placeholder="Select Dr. / Examiner..."
                  value={selectedEmId}
                  onChange={(val, selectedEmp) => {
                    const docName = selectedEmp?.em_name || '';
                    setDemographics(prev => ({
                      ...prev,
                      em_id: val || null,
                      examinerName: docName
                    }));
                  }}
                  required
                  size="md"
                />
              </Box>

              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Date</Typography>
                <Input
                  type="date"
                  value={demographics.date}
                  onChange={(e) => setDemographics({ ...demographics, date: e.target.value })}
                />
              </Box>

              <Box>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Time</Typography>
                <Input
                  value={demographics.time}
                  onChange={(e) => setDemographics({ ...demographics, time: e.target.value })}
                />
              </Box>
            </Box>

            <Divider sx={{ my: 2.5 }} />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Button
                size="md"
                variant="soft"
                color="neutral"
                startDecorator={<Print />}
                onClick={() => setIsPrintModalOpen(true)}
                sx={{
                  borderRadius: 'lg',
                  fontWeight: 700,
                  px: 2.5
                }}
              >
                Print Preview
              </Button>
              <Button
                size="md"
                variant="solid"
                color="primary"
                loading={isSubmitting}
                disabled={isSubmitting}
                startDecorator={<CheckCircle />}
                onClick={handleSaveForm}
                sx={{
                  borderRadius: 'lg',
                  fontWeight: 800,
                  px: 3,
                  boxShadow: 'md',
                  background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #1E3A8A 0%, #1E40AF 100%)'
                  }
                }}
              >
                Save Developmental Follow-Up Form
              </Button>
            </Box>
          </Sheet>
        </Box>
      ) : (
        /* TAB 2: SUBMISSIONS HISTORY */
        <Sheet
          variant="outlined"
          sx={{
            p: 2.5,
            borderRadius: 'xl',
            bgcolor: 'background.surface'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, gap: 2, flexWrap: 'wrap' }}>
            <Typography level="title-md" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
              <History color="primary" /> Saved Follow-Up Records History
            </Typography>

            <Input
              startDecorator={<Search />}
              placeholder="Search patient name or MRD No..."
              value={historySearchTerm}
              onChange={(e) => setHistorySearchTerm(e.target.value)}
              sx={{ width: { xs: '100%', sm: 300 } }}
            />
          </Box>

          {filteredSubmissions.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6, color: 'text.tertiary' }}>
              <Assignment sx={{ fontSize: 48, opacity: 0.5, mb: 1 }} />
              <Typography level="title-sm">No follow-up assessment records found.</Typography>
              <Typography level="body-xs">Save a new follow-up form from the form tab to view it here.</Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
              {filteredSubmissions.map((item) => (
                <Card key={item.id} variant="outlined" sx={{ borderRadius: 'lg', p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography level="title-md" sx={{ fontWeight: 800 }}>
                        {item.name || 'Unknown Patient'}
                      </Typography>
                      <Typography level="body-xs" color="neutral">
                        MRD No: <strong>{item.mrdNo || item.pt_no || '-'}</strong> | DOB: {item.dob || '-'} | EDD: {item.edd || '-'}
                      </Typography>
                    </Box>
                    <Chip color="success" size="sm" variant="soft">
                      {item.visits ? item.visits.length : 0} Visit Dates
                    </Chip>
                  </Box>

                  <Divider sx={{ my: 1.5 }} />

                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 2 }}>
                    <Typography level="body-xs">
                      Gestational Age: <strong>{item.gestationalAge || '-'}</strong>
                    </Typography>
                    <Typography level="body-xs">
                      Birth Weight: <strong>{item.birthWeight ? `${item.birthWeight} kg` : '-'}</strong>
                    </Typography>
                    <Typography level="body-xs">
                      Examiner: <strong>{item.examinerName || '-'}</strong>
                    </Typography>
                    <Typography level="body-xs">
                      Form Date: <strong>{item.date || '-'}</strong>
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <Button
                      size="sm"
                      variant="soft"
                      color="primary"
                      onClick={() => {
                        setDemographics(item);
                        if (item.visits) setVisits(item.visits);
                        if (item.patientId) setSelectedPatientId(item.patientId);
                        setActiveTab(0);
                      }}
                    >
                      Load / Edit Form
                    </Button>
                    <Button
                      size="sm"
                      variant="outlined"
                      color="neutral"
                      startDecorator={<Print />}
                      onClick={() => {
                        setDemographics(item);
                        if (item.visits) setVisits(item.visits);
                        setIsPrintModalOpen(true);
                      }}
                    >
                      Print
                    </Button>
                  </Box>
                </Card>
              ))}
            </Box>
          )}
        </Sheet>
      )}

      {/* Official Print Modal */}
      <AssessmentFollowUpPrintModal
        open={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        formData={{ ...demographics, visits }}
      />
    </Box>
  );
}
