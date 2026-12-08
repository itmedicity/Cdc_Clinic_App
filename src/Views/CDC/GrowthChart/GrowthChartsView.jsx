import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Button, Grid, Card,
  Chip, Avatar, Table, Alert,
  FormControl, FormLabel, Input, IconButton
} from '@mui/joy';
import { useColorScheme } from '@mui/joy/styles';
import {
  ShowChart, Print, GridView, ViewStream, Download, Add,
  CalendarMonth, Delete
} from '@mui/icons-material';
import GrowthChartsPdfDocument from './GrowthChartsPdfDocument';
import { succesNofity, warningNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import { useCDC } from '../CDCContext';
import SelectPatientRecord from '../components/SelectPatientRecord';
import DoctorEmployeeSelect from '../Masters/DoctorEmployeeSelect';
import {
  useAssignedPatientsFormatted,
  saveGrowthRecordApi,
  fetchGrowthRecordsByPatientApi,
  deleteGrowthRecordApi,
  saveParentVitalsApi,
  fetchParentVitalsByPatientApi,
  useDoctorEmployees
} from '../../../commonApi/commonApi';
import {
  extractPatientDemographics, isPatientUnder2Years,
  getAppropriateAssessmentAge
} from '../utils/patientUtils';
import { exportAndDownloadPdf } from '../utils/pdfExportUtils';

import GrowthChartSvgCard, {
  generateHeadCircData,
  generateHeightData,
  generateHeightData18Y,
  generateWeightData,
  generateWeightData18Y,
  generateBmiData,
  generateBmiData18Y,
  calculatePercentile,
  calculateBmiQuickStatus,
  CombinedBoysGrowthChartCard,
  calculateMph,
  calculateMphPercentile
} from './GrowthChartSvgCard';
import AddGrowthVisitModal from './AddGrowthVisitModal';

// ==========================================
// 3. MAIN DASHBOARD VIEW
// ==========================================
export default function GrowthChartsView() {
  const { mode, systemMode } = useColorScheme();
  const isDark = (mode === 'system' ? systemMode : mode) === 'dark';
  const { patients } = useCDC();
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [gender, setGender] = useState('BOY'); // 'BOY' (Current scope: Boys Charts)
  const [selectedPatientRawGender, setSelectedPatientRawGender] = useState('BOY');
  const [ageCategory, setAgeCategory] = useState('0-2'); // '0-2' | '0-18'
  const [layoutMode, setLayoutMode] = useState('GRID'); // 'COMBINED' | 'GRID' | 'SINGLE' | 'FULL_WIDTH' | 'TABLE'
  const [singleChartType, setSingleChartType] = useState('HC'); // 'HC' | 'HEIGHT' | 'WEIGHT' | 'BMI'
  // Selected Child Vitals State
  const [plotter, setPlotter] = useState({
    name: 'Select a Patient Record',
    mrdNo: 'MRD-0000',
    dob: '',
    edd: '',
    assignment_id: null,
    ageMonths: 12,
    ageYears: 1.0,
    gender: 'GIRL',
    headCircCm: 0,
    heightCm: 0,
    weightKg: 0,
    em_id: null,
    examinerName: ''
  });

  // Parent Height State for Mid-Parental Height (MPH) Calculator
  const [parentVitals, setParentVitals] = useState({
    motherHeight: '',
    fatherHeight: ''
  });
  const [isSavingParentVitals, setIsSavingParentVitals] = useState(false);

  // Live calculated Mid-Parental Height (MPH cm) & Percentile for Boys
  const liveMph = useMemo(() => {
    return calculateMph(parentVitals.fatherHeight, parentVitals.motherHeight, gender === 'GIRL');
  }, [parentVitals.fatherHeight, parentVitals.motherHeight, gender]);

  const liveMphPercentile = useMemo(() => {
    return calculateMphPercentile(liveMph);
  }, [liveMph]);

  // Live calculated Patient BMI by Parents Height (using liveMph and plotter.weightKg)
  const liveParentHeightBmi = useMemo(() => {
    if (liveMph && plotter.weightKg > 0) {
      const mphM = Number(liveMph) / 100;
      return Math.round((plotter.weightKg / (mphM * mphM)) * 10) / 10;
    }
    return null;
  }, [liveMph, plotter.weightKg]);

  // Handler to Save Parent Heights to therapy_visits
  const handleSaveParentVitals = async () => {
    if (isSavingParentVitals) return;
    if (!plotter.mrdNo || plotter.mrdNo === 'MRD-0000') {
      errorNofity('Please select a patient before saving parent details!');
      return;
    }

    if (!parentVitals.motherHeight && !parentVitals.fatherHeight) {
      errorNofity('Please enter Mother\'s or Father\'s height values!');
      return;
    }

    try {
      setIsSavingParentVitals(true);
      const payload = {
        pt_no: plotter.mrdNo,
        mother_height: parentVitals.motherHeight || null,
        father_height: parentVitals.fatherHeight || null,
        created_by: EmpauthId(),
        edited_by: EmpauthId()
      };

      const res = await saveParentVitalsApi(payload);
      if (res && res.success === 1) {
        succesNofity(`Saved parent height values to therapy_visits for ${plotter.name} (${plotter.mrdNo})`);
      } else {
        errorNofity(res?.message || 'Failed to save parent details');
      }
    } catch (err) {
      console.error("Error saving parent details:", err);
      errorNofity('Failed to save parent height values');
    } finally {
      setIsSavingParentVitals(false);
    }
  };




  // DB Growth Records State for Selected Patient
  const [dbGrowthRecords, setDbGrowthRecords] = useState([]);
  const [, setIsLoadingGrowthRecords] = useState(false);

  // Generate Data for all 4 Parameters (0-2 Years vs 0-18 Years WHO/IAP)
  const is18Y = ageCategory === '0-18';
  const hcData = useMemo(() => is18Y ? generateHeadCircData(gender === 'GIRL') : generateHeadCircData(gender === 'GIRL', 24), [gender, is18Y]);
  const heightData = useMemo(() => is18Y ? generateHeightData18Y(gender === 'GIRL') : generateHeightData(gender === 'GIRL', 24), [gender, is18Y]);
  const weightData = useMemo(() => is18Y ? generateWeightData18Y(gender === 'GIRL') : generateWeightData(gender === 'GIRL', 24), [gender, is18Y]);
  const bmiData = useMemo(() => is18Y ? generateBmiData18Y(gender === 'GIRL') : generateBmiData(gender === 'GIRL', 24), [gender, is18Y]);

  // Helper to load patient's growth records from DB
  const loadPatientGrowthRecords = async (ptNo) => {
    if (!ptNo || ptNo === 'MRD-0000') return;
    try {
      setIsLoadingGrowthRecords(true);
      const records = await fetchGrowthRecordsByPatientApi(ptNo);
      if (Array.isArray(records) && records.length > 0) {
        const formattedVisits = records.map(r => {
          const ageM = Number(r.age_in_months) || 0;
          const hCm = Number(r.height_cm) || 0;
          const wKg = Number(r.weight_kg) || 0;
          const hcCm = Number(r.head_circumference_cm) || 0;
          const bmiVal = Number(r.bmi) || (hCm > 0 && wKg > 0 ? Math.round((wKg / ((hCm / 100) ** 2)) * 10) / 10 : 0);

          return {
            id: r.growth_id,
            growth_id: r.growth_id,
            assignment_id: r.assignment_id,
            date: r.recorded_date ? new Date(r.recorded_date).toISOString().split('T')[0] : '',
            ageMonths: ageM,
            headCircCm: hcCm,
            heightCm: hCm,
            weightKg: wKg,
            bmi: bmiVal,
            head_percentile: r.head_percentile || calculatePercentile(hcCm, ageM, hcData),
            height_percentile: r.height_percentile || calculatePercentile(hCm, ageM, heightData),
            weight_percentile: r.weight_percentile || calculatePercentile(wKg, ageM, weightData),
            bmi_percentile: calculateBmiQuickStatus(hCm, wKg, gender === 'GIRL'),
            notes: r.recorded_by || 'Visit record'
          };
        });
        setDbGrowthRecords(formattedVisits);

        const latest = formattedVisits[formattedVisits.length - 1];
        if (latest) {
          setPlotter(prev => ({
            ...prev,
            ageMonths: latest.ageMonths,
            headCircCm: latest.headCircCm || prev.headCircCm,
            heightCm: latest.heightCm || prev.heightCm,
            weightKg: latest.weightKg || prev.weightKg
          }));
        }
      } else {
        setDbGrowthRecords([]);
      }
    } catch (err) {
      console.error("Error loading patient growth records:", err);
    } finally {
      setIsLoadingGrowthRecords(false);
    }
  };

  // New Visit Record Modal State
  const [isAddVisitModalOpen, setIsAddVisitModalOpen] = useState(false);
  const [isSavingVisit, setIsSavingVisit] = useState(false);
  const [newVisitData, setNewVisitData] = useState({
    date: new Date().toISOString().split('T')[0],
    ageMonths: 12,
    headCircCm: '',
    heightCm: '',
    weightKg: '',
    notes: 'Follow-up visit',
    em_id: null,
    examinerName: ''
  });

  // Doctor / Physician Employee list for examiner dropdown (matching LEST/TDSC)
  const { data: doctorEmpList = [] } = useDoctorEmployees();

  const selectedEmId = useMemo(() => {
    const emId = plotter.em_id || newVisitData.em_id;
    const exName = plotter.examinerName || newVisitData.examinerName;
    if (emId) {
      const match = doctorEmpList.find(e => Number(e.em_id) === Number(emId));
      return match ? match.em_id : emId;
    }
    if (exName) {
      const match = doctorEmpList.find(
        e => e.em_name?.trim().toLowerCase() === exName?.trim().toLowerCase()
      );
      return match ? match.em_id : null;
    }
    return null;
  }, [plotter.em_id, plotter.examinerName, newVisitData.em_id, newVisitData.examinerName, doctorEmpList]);

  // Assignment Date Filter for patient search (via reusable React Query hook)
  const [assignedPatientDateFilter, setAssignedPatientDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const { assignedPatients = [] } = useAssignedPatientsFormatted(assignedPatientDateFilter);

  // Handle Search Selection by Child Name or MRD Number
  const handleSelectPatientFromSearch = (patientId, passedTarget = null) => {
    setSelectedPatientId(patientId);
    const target = passedTarget || (assignedPatients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId)) || (patients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId));
    if (target) {
      const ptName = target.ptc_ptname || target.name || `Patient (${target.patient_id || target.pt_no || target.id})`;
      const mrd = target.pt_no || target.mrdNo || `MRD-${target.patient_id || target.id}`;
      const rawSex = target.ptc_sex || target.gender || target.sex || '';
      const sex = (String(rawSex).toUpperCase() === 'M' || String(rawSex).toUpperCase() === 'MALE' || String(rawSex) === '1' || String(rawSex).toUpperCase() === 'BOY') ? 'BOY' : 'GIRL';
      const yearage = target.ptn_yearage !== undefined && target.ptn_yearage !== null ? target.ptn_yearage : (target.ageYears || target.chronoAgeYrs || 0);
      const monthage = target.ptn_monthage !== undefined && target.ptn_monthage !== null ? target.ptn_monthage : (target.ageMonths || target.chronoAgeMo || 0);
      const totalAgeM = (yearage * 12) + monthage;

      const demo = extractPatientDemographics(target);
      const appropriate = getAppropriateAssessmentAge({
        dob: demo.dob,
        edd: demo.edd,
        ageYears: yearage,
        ageMonths: monthage
      });
      const calcMonths = appropriate.totalMonths || totalAgeM || monthage || 12;

      setSelectedPatientRawGender(sex);
      setGender(sex);

      // Auto-determine Age Bracket: Birth to 2 Years (<=24 mos) vs 1 to 18 Years (>24 mos)
      if (calcMonths <= 24) {
        setAgeCategory('0-2');
        setLayoutMode('GRID');
      } else {
        setAgeCategory('0-18');
        setLayoutMode('COMBINED');
      }

      let initialEmId = null;
      let initialExaminer = '';
      const doc = demo.doctorName || target.doctor_name || target.doctorName || '';
      if (doc) {
        initialExaminer = doc;
        const match = doctorEmpList.find(e => e.em_name?.trim().toLowerCase() === doc.trim().toLowerCase());
        if (match) initialEmId = match.em_id;
      }

      setPlotter({
        name: ptName,
        mrdNo: mrd,
        dob: demo.dob,
        edd: demo.edd,
        assignment_id: target.assignment_id || null,
        ageMonths: calcMonths,
        ageYears: appropriate.years || yearage,
        gender: sex,
        headCircCm: target.headCircCm || 0,
        heightCm: target.heightCm || 0,
        weightKg: target.weightKg || 0,
        em_id: initialEmId,
        examinerName: initialExaminer
      });

      setNewVisitData(prev => ({
        ...prev,
        ageMonths: calcMonths || 12,
        headCircCm: target.headCircCm || '',
        heightCm: target.heightCm || '',
        weightKg: target.weightKg || '',
        em_id: initialEmId,
        examinerName: initialExaminer
      }));

      // Load DB growth records for selected patient
      loadPatientGrowthRecords(mrd);

      // Fetch parent height values from therapy_visits table for selected patient
      (async () => {
        try {
          const searchPtNos = Array.from(new Set([mrd, target.pt_no, target.patient_id, target.id].filter(Boolean)));
          let foundPv = null;
          for (const pid of searchPtNos) {
            const pv = await fetchParentVitalsByPatientApi(pid);
            if (pv && ((pv.mother_height !== null && pv.mother_height !== undefined) || (pv.father_height !== null && pv.father_height !== undefined))) {
              foundPv = pv;
              break;
            }
          }
          if (foundPv) {
            setParentVitals({
              motherHeight: foundPv.mother_height !== null && foundPv.mother_height !== undefined ? String(foundPv.mother_height) : '',
              fatherHeight: foundPv.father_height !== null && foundPv.father_height !== undefined ? String(foundPv.father_height) : ''
            });
          } else {
            setParentVitals({ motherHeight: '', fatherHeight: '' });
          }
        } catch (pvErr) {
          console.error("Error loading parent vitals for patient:", pvErr);
        }
      })();

      succesNofity(`Loaded growth parameters for ${ptName} (${mrd})`);
    }
  };

  // Active Patient Visits History List
  const currentPatientVisits = useMemo(() => {
    if (dbGrowthRecords && dbGrowthRecords.length > 0) {
      return [...dbGrowthRecords].sort((a, b) => a.ageMonths - b.ageMonths);
    }
    return [];
  }, [dbGrowthRecords]);

  // Handler to Add a New Patient Visit
  const handleAddNewVisit = async () => {
    if (isSavingVisit) return;
    if (!plotter.mrdNo || plotter.mrdNo === 'MRD-0000') {
      warningNofity('Please select a patient before recording a visit!');
      return;
    }

    const activeExaminer = newVisitData.examinerName || plotter.examinerName || '';
    const activeEmId = newVisitData.em_id || plotter.em_id || null;

    if (!activeExaminer && !activeEmId) {
      warningNofity('Examiner / Physician Name is mandatory before submitting growth visit entry!');
      return;
    }

    const ageM = Number(newVisitData.ageMonths) || 0;
    const hCm = Number(newVisitData.heightCm) || 0;
    const wKg = Number(newVisitData.weightKg) || 0;
    const hcCm = Number(newVisitData.headCircCm) || 0;
    let bmiVal = 0;
    if (hCm > 0 && wKg > 0) {
      const hM = hCm / 100;
      bmiVal = Math.round((wKg / (hM * hM)) * 10) / 10;
    }

    const headPct = calculatePercentile(hcCm, ageM, hcData);
    const heightPct = calculatePercentile(hCm, ageM, heightData);
    const weightPct = calculatePercentile(wKg, ageM, weightData);

    const payload = {
      pt_no: plotter.mrdNo,
      assignment_id: plotter.assignment_id || null,
      age_in_months: ageM,
      height_cm: hCm,
      weight_kg: wKg,
      head_circumference_cm: hcCm,
      bmi: bmiVal,
      weight_percentile: weightPct,
      height_percentile: heightPct,
      head_percentile: headPct,
      recorded_date: newVisitData.date,
      recorded_by: activeExaminer ? `${activeExaminer}${newVisitData.notes ? ' - ' + newVisitData.notes : ''}` : (newVisitData.notes || 'Follow-up visit'),
      examinerName: activeExaminer,
      em_id: activeEmId,
      created_by: EmpauthId(),
      edited_by: EmpauthId()
    };

    try {
      setIsSavingVisit(true);
      const res = await saveGrowthRecordApi(payload);
      if (res && (res.success === 1 || res.data?.growth_id || res.growth_id)) {
        succesNofity(`Added new visit entry for ${plotter.name} on ${newVisitData.date}`);
        setIsAddVisitModalOpen(false);
        // Refresh growth records from database
        await loadPatientGrowthRecords(plotter.mrdNo);
      } else {
        errorNofity(res?.message || 'Failed to insert growth record into database');
      }
    } catch (err) {
      console.error("Error saving growth record:", err);
      errorNofity('Failed to save visit entry to database');
    } finally {
      setIsSavingVisit(false);
    }
  };

  // Handler to Delete a Visit Entry
  const handleDeleteVisit = async (visitId) => {
    if (typeof visitId === 'number' || (typeof visitId === 'string' && !visitId.startsWith('v_') && !visitId.startsWith('v1'))) {
      try {
        const res = await deleteGrowthRecordApi(visitId);
        if (res && res.success === 1) {
          succesNofity('Visit measurement record removed from database.');
          if (plotter.mrdNo) {
            await loadPatientGrowthRecords(plotter.mrdNo);
          }
          return;
        }
      } catch (err) {
        console.error("Error deleting growth record:", err);
      }
    }

    setDbGrowthRecords(prev => prev.filter(v => v.id !== visitId));
    succesNofity('Visit measurement record removed.');
  };

  // Calculate Child BMI
  const computedBmi = useMemo(() => {
    if (plotter.heightCm > 0 && plotter.weightKg > 0) {
      const heightM = plotter.heightCm / 100;
      return Math.round((plotter.weightKg / (heightM * heightM)) * 10) / 10;
    }
    return 17.0;
  }, [plotter.heightCm, plotter.weightKg]);

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // PDF Download Handler
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      await exportAndDownloadPdf(
        <GrowthChartsPdfDocument
          plotter={plotter}
          computedBmi={computedBmi}
          parentHeightBmi={liveParentHeightBmi}
          gender={gender}
          ageCategory={ageCategory}
          hcData={hcData}
          parentVitals={parentVitals}
          liveMph={liveMph}
          liveMphPercentile={liveMphPercentile}
          examinerName={plotter.examinerName || newVisitData.examinerName || ''}
        />,
        `Growth_Report_${plotter.name.replace(/\s+/g, '_')}_${plotter.mrdNo.replace(/\//g, '-')}.pdf`,
        { successMessage: 'Growth Charts PDF Report downloaded successfully!' }
      );
    } catch (err) {
      console.error('PDF Generation Error:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const genderColor = gender === 'GIRL' ? '#EC4899' : '#0EA5E9';

  return (
    <Box id="growth-charts-printable-area" sx={{ display: 'flex', flexDirection: 'column', gap: 3, pb: 6 }}>

      {/* 1. HEADER BRANDING CARD (Sticky) */}
      <Box
        className="no-print"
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
        <Card
          variant="outlined"
          sx={{
            p: { xs: 1, sm: 1.25, md: 1.5 },
            borderRadius: 'xl',
            background: isDark
              ? (gender === 'GIRL'
                ? 'linear-gradient(135deg, #4c0519 0%, #831843 50%, #9f1239 100%)'
                : 'linear-gradient(135deg, #0c4a6e 0%, #075985 50%, #0369a1 100%)')
              : (gender === 'GIRL'
                ? 'linear-gradient(135deg, #FFF1F2 0%, #FCE7F3 50%, #FBCFE8 100%)'
                : 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 50%, #BAE6FD 100%)'),
            border: `1px solid ${gender === 'GIRL' ? '#F472B6' : '#38BDF8'}`,
            boxShadow: 'sm'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.2, sm: 1.5 }, mb: 0 }}>
                <Avatar variant="solid" color="primary" sx={{ bgcolor: genderColor, width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 } }}>
                  <ShowChart sx={{ fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 }, color: '#ffffff' }} />
                </Avatar>
                <Typography level="h4" sx={{ color: isDark ? (gender === 'GIRL' ? '#fbcfe8' : '#e0f2fe') : (gender === 'GIRL' ? '#9F1239' : '#0C4A6E'), fontWeight: 800, fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' }, letterSpacing: 0.2, lineHeight: 1.2 }}>
                  Child Anthropometric & Growth Portfolio Dashboard
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                size="sm"
                variant="solid"
                color="warning"
                startDecorator={<Add />}
                onClick={() => setIsAddVisitModalOpen(true)}
                sx={{ fontWeight: 800, borderRadius: 'lg', color: '#000000', bgcolor: '#F59E0B', fontSize: { xs: '0.75rem', sm: '0.8rem' } }}
              >
                Record New Visit Vitals
              </Button>

              <Button
                size="sm"
                variant="solid"
                color="success"
                startDecorator={<Download />}
                loading={isGeneratingPdf}
                onClick={handleDownloadPdf}
                sx={{ fontWeight: 700, borderRadius: 'lg', fontSize: { xs: '0.75rem', sm: '0.8rem' } }}
              >
                Download PDF Report
              </Button>

              <Button
                size="sm"
                variant="soft"
                color="neutral"
                startDecorator={<Print />}
                onClick={() => window.print()}
                sx={{
                  fontWeight: 700,
                  borderRadius: 'lg',
                  fontSize: { xs: '0.75rem', sm: '0.8rem' },
                  bgcolor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.7)',
                  color: isDark ? (gender === 'GIRL' ? '#fbcfe8' : '#e0f2fe') : (gender === 'GIRL' ? '#9F1239' : '#0C4A6E')
                }}
              >
                Print View
              </Button>
            </Box>
          </Box>
        </Card>
      </Box>

      {/* 2. PATIENT SEARCH & QUICK ANTHROPOMETRY VITALS BANNER */}
      <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface', boxShadow: 'sm' }}>
        <Box sx={{ mb: 0 }}>
          <SelectPatientRecord
            dateValue={assignedPatientDateFilter}
            onDateChange={(e) => setAssignedPatientDateFilter(e.target.value)}
            selectedPatientId={selectedPatientId}
            patientsList={assignedPatients}
            onSelectPatient={(pt) => {
              const ptId = pt.patient_id || pt.id || pt.pt_no;
              setSelectedPatientId(ptId);
              handleSelectPatientFromSearch(ptId, pt);
            }}
            onClear={() => {
              setSelectedPatientId('');
              setParentVitals({ motherHeight: '', fatherHeight: '' });
              setSelectedPatientRawGender('BOY');
              setDbGrowthRecords([]);
              setPlotter({
                name: 'Select a Patient Record',
                mrdNo: 'MRD-0000',
                assignment_id: null,
                ageMonths: 12,
                ageYears: 1.0,
                gender: 'GIRL',
                headCircCm: 0,
                heightCm: 0,
                weightKg: 0,
                em_id: null,
                examinerName: ''
              });
              setNewVisitData(prev => ({
                ...prev,
                em_id: null,
                examinerName: ''
              }));
            }}
          />
        </Box>

        {selectedPatientId && (
          <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              size="sm"
              variant="soft"
              color={gender === 'GIRL' ? 'danger' : 'primary'}
              sx={{ fontWeight: 800 }}
            >
              {gender === 'GIRL' ? '👧 Active Theme: GIRLS (Pink Chart Sheet)' : '👦 Active Theme: BOYS (Blue Chart Sheet)'}
            </Chip>
            {plotter.dob && (
              <Chip size="sm" variant="outlined" color="neutral" sx={{ fontWeight: 700 }}>
                DOB: {plotter.dob}
              </Chip>
            )}
            {plotter.edd && (
              <Chip size="sm" variant="soft" color="warning" sx={{ fontWeight: 700 }}>
                EDD: {plotter.edd}
              </Chip>
            )}
          </Box>
        )}

        <Grid container spacing={2} sx={{ mt: 1.5 }} alignItems="center">
          <Grid xs={12} sm={6} md={4}>
            <DoctorEmployeeSelect
              label="Examiner / Physician Name"
              placeholder="Select Dr. / Examiner..."
              value={selectedEmId}
              onChange={(val, selectedEmp) => {
                const docName = selectedEmp?.em_name || '';
                setPlotter(prev => ({
                  ...prev,
                  em_id: val || null,
                  examinerName: docName
                }));
                setNewVisitData(prev => ({
                  ...prev,
                  em_id: val || null,
                  examinerName: docName
                }));
              }}
              required
              size="sm"
            />
          </Grid>
        </Grid>
      </Card>

      {/* 2.5 PARENT HEIGHT & WEIGHT INPUTS (MID-PARENTAL HEIGHT CALCULATOR) */}
      <Card
        variant="outlined"
        sx={{
          p: 2.5,
          borderRadius: 'xl',
          bgcolor: isDark ? 'rgba(14, 165, 233, 0.12)' : '#F0F9FF',
          border: isDark ? '2px solid #0284C7' : '2px solid #38BDF8',
          boxShadow: 'sm'
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Typography level="title-md" sx={{ fontWeight: 800, color: isDark ? '#38BDF8' : '#0369A1', display: 'flex', alignItems: 'center', gap: 1 }}>
            👪 Parent Heights & Mid-Parental Height (MPH) Calculator
          </Typography>
          {liveMph ? (
            <Chip color="primary" variant="solid" size="md" sx={{ fontWeight: 800, bgcolor: '#0284C7' }}>
              Calculated MPH: {liveMph} cm ({liveMphPercentile})
            </Chip>
          ) : (
            <Chip color="warning" variant="soft" size="md" sx={{ fontWeight: 700 }}>
              ⚠️ Parent Heights Not Entered
            </Chip>
          )}
        </Box>

        {!parentVitals.motherHeight && !parentVitals.fatherHeight && (
          <Alert
            color="primary"
            variant="soft"
            sx={{
              mb: 2,
              borderRadius: 'md',
              bgcolor: isDark ? 'rgba(56, 189, 248, 0.15)' : undefined,
              border: isDark ? '1px solid #0284C7' : '1px solid #BAE6FD'
            }}
          >
            <Typography level="body-xs" sx={{ fontWeight: 700, color: isDark ? '#e0f2fe' : '#0C4A6E' }}>
              🎯 Enter Mother&apos;s and Father&apos;s heights below to calculate the child&apos;s Mid-Parental Expected Target Height and plot the target trajectory on the growth charts.
            </Typography>
          </Alert>
        )}

        <Grid container spacing={2} alignItems="center">
          <Grid xs={12} sm={6} md={4}>
            <FormControl size="sm">
              <FormLabel sx={{ fontWeight: 700, color: isDark ? 'text.primary' : '#0F172A' }}>Mother&apos;s Height (cm)</FormLabel>
              <Input
                type="number"
                placeholder="e.g. 160"
                value={parentVitals.motherHeight}
                onChange={(e) => setParentVitals(prev => ({ ...prev, motherHeight: e.target.value }))}
                slotProps={{ input: { step: '0.1', min: '100', max: '220' } }}
              />
            </FormControl>
          </Grid>

          <Grid xs={12} sm={6} md={4}>
            <FormControl size="sm">
              <FormLabel sx={{ fontWeight: 700, color: isDark ? 'text.primary' : '#0F172A' }}>Father&apos;s Height (cm)</FormLabel>
              <Input
                type="number"
                placeholder="e.g. 173"
                value={parentVitals.fatherHeight}
                onChange={(e) => setParentVitals(prev => ({ ...prev, fatherHeight: e.target.value }))}
                slotProps={{ input: { step: '0.1', min: '100', max: '220' } }}
              />
            </FormControl>
          </Grid>

          <Grid xs={12} md={4} sx={{ mt: { xs: 1, md: 3 } }}>
            <Button
              variant="solid"
              color="primary"
              loading={isSavingParentVitals}
              disabled={isSavingParentVitals}
              onClick={handleSaveParentVitals}
              sx={{ fontWeight: 800, width: '100%', borderRadius: 'md', bgcolor: '#0284C7' }}
            >
              Save Parent Heights
            </Button>
          </Grid>
        </Grid>

        {liveMph && (
          <Box sx={{ mt: 2, pt: 1.5, borderTop: isDark ? '1px solid #0284C7' : '1px solid #BAE6FD', display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography level="body-xs" sx={{ fontWeight: 800, color: isDark ? '#7dd3fc' : '#0C4A6E' }}>
              🎯 Mid-Parental Height (MPH): <span style={{ fontSize: '13px', fontWeight: 900, color: isDark ? '#60a5fa' : '#1E40AF' }}>{liveMph} cm</span>
            </Typography>
            <Typography level="body-xs" sx={{ fontWeight: 800, color: isDark ? '#7dd3fc' : '#0C4A6E' }}>
              📊 Target Centile: <span style={{ fontSize: '13px', fontWeight: 900, color: isDark ? '#4ade80' : '#15803D' }}>{liveMphPercentile}</span>
            </Typography>
            <Typography level="body-xs" sx={{ fontWeight: 800, color: isDark ? '#7dd3fc' : '#0C4A6E' }}>
              📐 Projected Adult Range (±5 cm): <span style={{ fontWeight: 800, color: isDark ? '#38bdf8' : '#0369A1' }}>{(liveMph - 5).toFixed(1)} cm – {(liveMph + 5).toFixed(1)} cm</span>
            </Typography>

            {liveParentHeightBmi && (
              <Chip color="primary" variant="solid" size="md" sx={{ fontWeight: 800, bgcolor: '#2563EB', color: '#ffffff' }}>
                1️⃣ 1st: BMI by Parents Height: {liveParentHeightBmi} kg/m²
              </Chip>
            )}
            <Chip color="info" variant="soft" size="md" sx={{ fontWeight: 800, border: isDark ? '1px solid #38BDF8' : '1px solid #0284C7', color: isDark ? '#7dd3fc' : '#0369A1' }}>
              2️⃣ 2nd: Actual BMI by Vitals: {computedBmi} kg/m²
            </Chip>
          </Box>
        )}
      </Card>

      {/* 3. DASHBOARD CONTROL BAR */}
      <Card variant="outlined" sx={{ p: 2, borderRadius: 'xl', bgcolor: 'background.surface' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          {/* Layout Mode Selector */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              size="sm"
              variant={layoutMode === 'COMBINED' ? 'solid' : 'plain'}
              color="primary"
              onClick={() => setLayoutMode('COMBINED')}
              sx={{ fontWeight: 800, borderRadius: 'md', bgcolor: layoutMode === 'COMBINED' ? '#0284C7' : undefined }}
            >
              📄 WHO/IAP Combined Chart & MPH Calculator
            </Button>
            <Button
              size="sm"
              variant={layoutMode === 'FULL_WIDTH' ? 'solid' : 'plain'}
              color="primary"
              onClick={() => setLayoutMode('FULL_WIDTH')}
              sx={{ fontWeight: 700, borderRadius: 'md' }}
            >
              🖥️ Full Width (100% Stack)
            </Button>
            <Button
              size="sm"
              variant={layoutMode === 'GRID' ? 'solid' : 'plain'}
              color="primary"
              startDecorator={<GridView />}
              onClick={() => setLayoutMode('GRID')}
              sx={{ fontWeight: 700, borderRadius: 'md' }}
            >
              📊 2x2 Grid View
            </Button>
            <Button
              size="sm"
              variant={layoutMode === 'SINGLE' ? 'solid' : 'plain'}
              color="primary"
              startDecorator={<ViewStream />}
              onClick={() => setLayoutMode('SINGLE')}
              sx={{ fontWeight: 700, borderRadius: 'md' }}
            >
              🔍 Single Focus Chart
            </Button>
            <Button
              size="sm"
              variant={layoutMode === 'TABLE' ? 'solid' : 'plain'}
              color="primary"
              onClick={() => setLayoutMode('TABLE')}
              sx={{ fontWeight: 700, borderRadius: 'md' }}
            >
              📋 Reference Table
            </Button>
          </Box>

          {/* Age Category Selector */}
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Typography level="body-xs" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>
              Age Bracket:
            </Typography>
            <Button
              size="sm"
              variant={ageCategory === '0-2' ? 'solid' : 'outlined'}
              color="primary"
              onClick={() => setAgeCategory('0-2')}
              sx={{ fontWeight: 800 }}
            >
              👶 Birth – 2 Years (0–24 Months)
            </Button>
            <Button
              size="sm"
              variant={ageCategory === '0-18' ? 'solid' : 'outlined'}
              color="primary"
              onClick={() => {
                setAgeCategory('0-18');
                setLayoutMode('COMBINED');
              }}
              sx={{ fontWeight: 800 }}
            >
              👦 0 – 18 Years (WHO 2006 & IAP 2015 Combined)
            </Button>
          </Box>

          {/* Gender Selector */}
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Typography level="body-xs" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>
              Gender Theme:
            </Typography>
            <Button
              size="sm"
              variant={gender === 'GIRL' ? 'solid' : 'outlined'}
              onClick={() => setGender('GIRL')}
              sx={{ bgcolor: gender === 'GIRL' ? '#EC4899' : undefined, color: gender === 'GIRL' ? '#fff' : undefined, fontWeight: 800 }}
            >
              👧 GIRLS (Pink Chart Sheet)
            </Button>
            <Button
              size="sm"
              variant={gender === 'BOY' ? 'solid' : 'outlined'}
              onClick={() => setGender('BOY')}
              sx={{ bgcolor: gender === 'BOY' ? '#0EA5E9' : undefined, color: gender === 'BOY' ? '#fff' : undefined, fontWeight: 800 }}
            >
              👦 BOYS (Blue Chart Sheet)
            </Button>
          </Box>
        </Box>
      </Card>

      {/* 3.5 LAYOUT MODE: WHO 2006 & IAP 2015 COMBINED CHART WITH MPH CALCULATOR */}
      {(layoutMode === 'COMBINED' || (is18Y && layoutMode !== 'SINGLE' && layoutMode !== 'TABLE')) && (
        <Box sx={{ width: '100%' }}>
          <CombinedBoysGrowthChartCard
            motherHeight={parentVitals.motherHeight}
            fatherHeight={parentVitals.fatherHeight}
            visitHistory={currentPatientVisits}
            patientName={plotter.name}
            mrdNo={plotter.mrdNo}
            gender={gender}
          />
        </Box>
      )}

      {/* 4. LAYOUT MODE: FULL WIDTH 100% STACK (ALL 4 CHARTS FULL WIDTH) */}
      {layoutMode === 'FULL_WIDTH' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, width: '100%' }}>
          <GrowthChartSvgCard
            title="Head Circumference-for-Age"
            unit="cm"
            gender={gender}
            chartData={hcData}
            paramKey="headCircCm"
            visitHistory={currentPatientVisits}
            isFullWidth={true}
            ageCategory={ageCategory}
            liveMph={liveMph}
          />
          <GrowthChartSvgCard
            title="Length / Height-for-Age"
            unit="cm"
            gender={gender}
            chartData={heightData}
            paramKey="heightCm"
            visitHistory={currentPatientVisits}
            isFullWidth={true}
            ageCategory={ageCategory}
            liveMph={liveMph}
          />
          <GrowthChartSvgCard
            title="Weight-for-Age"
            unit="kg"
            gender={gender}
            chartData={weightData}
            paramKey="weightKg"
            visitHistory={currentPatientVisits}
            isFullWidth={true}
            ageCategory={ageCategory}
            liveMph={liveMph}
          />
          <GrowthChartSvgCard
            title={is18Y ? (gender === 'GIRL' ? 'Girls IAP BMI Chart (5-18 Years)' : 'Boys IAP BMI Chart (5-18 Years)') : 'Body Mass Index (BMI)-for-Age'}
            unit="kg/m²"
            gender={gender}
            chartData={bmiData}
            paramKey="bmi"
            visitHistory={currentPatientVisits}
            isFullWidth={true}
            ageCategory={ageCategory}
            liveMph={liveMph}
          />
        </Box>
      )}

      {/* 4. LAYOUT 1: 4-CHART PORTFOLIO VIEW (2x2 GRID) */}
      {layoutMode === 'GRID' && (
        <Grid container spacing={2.5}>
          {/* Chart 1: Head Circumference */}
          <Grid xs={12} md={6}>
            <GrowthChartSvgCard
              title="Head Circumference-for-Age"
              unit="cm"
              gender={gender}
              chartData={hcData}
              paramKey="headCircCm"
              visitHistory={currentPatientVisits}
              isCompact={true}
              ageCategory={ageCategory}
              liveMph={liveMph}
            />
          </Grid>

          {/* Chart 2: Length / Height */}
          <Grid xs={12} md={6}>
            <GrowthChartSvgCard
              title="Length / Height-for-Age"
              unit="cm"
              gender={gender}
              chartData={heightData}
              paramKey="heightCm"
              visitHistory={currentPatientVisits}
              isCompact={true}
              ageCategory={ageCategory}
              liveMph={liveMph}
            />
          </Grid>

          {/* Chart 3: Weight */}
          <Grid xs={12} md={6}>
            <GrowthChartSvgCard
              title="Weight-for-Age"
              unit="kg"
              gender={gender}
              chartData={weightData}
              paramKey="weightKg"
              visitHistory={currentPatientVisits}
              isCompact={true}
              ageCategory={ageCategory}
              liveMph={liveMph}
            />
          </Grid>

          {/* Chart 4: BMI */}
          <Grid xs={12} md={6}>
            <GrowthChartSvgCard
              title={is18Y ? (gender === 'GIRL' ? 'Girls IAP BMI Chart (5-18 Years)' : 'Boys IAP BMI Chart (5-18 Years)') : 'BMI-for-Age'}
              unit="kg/m²"
              gender={gender}
              chartData={bmiData}
              paramKey="bmi"
              visitHistory={currentPatientVisits}
              isCompact={true}
              ageCategory={ageCategory}
              liveMph={liveMph}
            />
          </Grid>
        </Grid>
      )}

      {/* 5. LAYOUT 2: SINGLE EXPANDED FOCUS CHART VIEW */}
      {layoutMode === 'SINGLE' && (
        <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface' }}>
          {/* Parameter Switcher */}
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Button size="sm" variant={singleChartType === 'HC' ? 'solid' : 'outlined'} onClick={() => setSingleChartType('HC')}>Head Circumference</Button>
            <Button size="sm" variant={singleChartType === 'HEIGHT' ? 'solid' : 'outlined'} onClick={() => setSingleChartType('HEIGHT')}>Length / Height</Button>
            <Button size="sm" variant={singleChartType === 'WEIGHT' ? 'solid' : 'outlined'} onClick={() => setSingleChartType('WEIGHT')}>Weight</Button>
            <Button size="sm" variant={singleChartType === 'BMI' ? 'solid' : 'outlined'} onClick={() => setSingleChartType('BMI')}>BMI</Button>
          </Box>

          <GrowthChartSvgCard
            title={singleChartType === 'HC' ? 'Head Circumference-for-Age' : singleChartType === 'HEIGHT' ? 'Length / Height-for-Age' : singleChartType === 'WEIGHT' ? 'Weight-for-Age' : (is18Y ? (gender === 'GIRL' ? 'Girls IAP BMI Chart (5-18 Years)' : 'Boys IAP BMI Chart (5-18 Years)') : 'BMI-for-Age')}
            unit={singleChartType === 'HC' || singleChartType === 'HEIGHT' ? 'cm' : singleChartType === 'WEIGHT' ? 'kg' : 'kg/m²'}
            gender={gender}
            chartData={singleChartType === 'HC' ? hcData : singleChartType === 'HEIGHT' ? heightData : singleChartType === 'WEIGHT' ? weightData : bmiData}
            paramKey={singleChartType === 'HC' ? 'headCircCm' : singleChartType === 'HEIGHT' ? 'heightCm' : singleChartType === 'WEIGHT' ? 'weightKg' : 'bmi'}
            visitHistory={currentPatientVisits}
            isCompact={false}
            ageCategory={ageCategory}
            liveMph={liveMph}
          />
        </Card>
      )}

      {/* 6. LAYOUT 3: PERCENTILE REFERENCE LOOKUP TABLE & MPH CALCULATOR */}
      {layoutMode === 'TABLE' && (
        <Grid container spacing={3}>
          <Grid xs={12} md={7}>
            <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface' }}>
              <Typography level="title-md" sx={{ fontWeight: 700, mb: 2 }}>
                WHO 2006 & IAP 2015 Height Percentiles Lookup Table ({gender}S — 0 to 18 Years)
              </Typography>

              <Table
                borderAxis="bothBetween"
                hoverRow
                sx={{
                  borderRadius: 'lg',
                  overflow: 'hidden',
                  '& th': {
                    bgcolor: '#1E293B !important',
                    color: '#ffffff !important',
                    fontWeight: 800
                  }
                }}
              >
                <thead>
                  <tr>
                    <th style={{ color: '#ffffff', width: '16%' }}>Age</th>
                    <th style={{ color: '#FCA5A5', width: '12%', textAlign: 'center' }}>3rd %</th>
                    <th style={{ color: '#FDBA74', width: '12%', textAlign: 'center' }}>10th %</th>
                    <th style={{ color: '#FDE047', width: '12%', textAlign: 'center' }}>25th %</th>
                    <th style={{ color: '#6EE7B7', width: '16%', textAlign: 'center' }}>50th Median</th>
                    <th style={{ color: '#FDE047', width: '12%', textAlign: 'center' }}>75th %</th>
                    <th style={{ color: '#FDBA74', width: '12%', textAlign: 'center' }}>90th %</th>
                    <th style={{ color: '#FCA5A5', width: '12%', textAlign: 'center' }}>97th %</th>
                  </tr>
                </thead>
                <tbody>
                  {heightData.map((row) => (
                    <tr key={row.year}>
                      <td style={{ fontWeight: 700 }}>{row.year === 0 ? 'Birth' : `${row.year} yrs`}</td>
                      <td style={{ textAlign: 'center', color: '#DC2626', fontWeight: 600 }}>{row.p3}</td>
                      <td style={{ textAlign: 'center', color: '#F97316', fontWeight: 600 }}>{row.p10}</td>
                      <td style={{ textAlign: 'center', color: '#CA8A04', fontWeight: 600 }}>{row.p25}</td>
                      <td style={{ textAlign: 'center', color: '#10B981', fontWeight: 800 }}>{row.p50}</td>
                      <td style={{ textAlign: 'center', color: '#CA8A04', fontWeight: 600 }}>{row.p75}</td>
                      <td style={{ textAlign: 'center', color: '#F97316', fontWeight: 600 }}>{row.p90}</td>
                      <td style={{ textAlign: 'center', color: '#B91C1C', fontWeight: 600 }}>{row.p97}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </Grid>

          {/* MPH Percentile Calculator Table */}
          <Grid xs={12} md={5}>
            <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface' }}>
              <Typography level="title-md" sx={{ fontWeight: 800, color: '#0369A1', mb: 1 }}>
                MPH Percentile Calculator Table
              </Typography>
              <Typography level="body-xs" sx={{ color: 'text.secondary', mb: 2 }}>
                Mid-Parental Height (MPH) percentile mapping for Parents' Height in CM
              </Typography>

              <Table
                borderAxis="bothBetween"
                hoverRow
                size="sm"
                sx={{
                  borderRadius: 'lg',
                  overflow: 'hidden',
                  '& th': {
                    bgcolor: '#0F172A !important',
                    color: '#ffffff !important',
                    fontWeight: 800
                  }
                }}
              >
                <thead>
                  <tr>
                    <th style={{ textAlign: 'center' }}>Father's Height</th>
                    <th style={{ textAlign: 'center', color: '#38BDF8' }}>MPH Centile</th>
                    <th style={{ textAlign: 'center' }}>Mother's Height</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { f: 150, centile: '', m: 137 },
                    { f: 158, centile: '3rd', m: 145 },
                    { f: 163, centile: '10th', m: 150 },
                    { f: 168, centile: '25th', m: 155 },
                    { f: 173, centile: '50th', m: 160 },
                    { f: 178, centile: '75th', m: 165 },
                    { f: 182, centile: '90th', m: 169 },
                    { f: 187, centile: '97th', m: 174 },
                    { f: 190, centile: '', m: 177 }
                  ].map((r, i) => (
                    <tr key={i}>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{r.f} cm</td>
                      <td style={{ textAlign: 'center', fontWeight: 900, color: r.centile ? '#0284C7' : '#94A3B8' }}>
                        {r.centile || '—'}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{r.m} cm</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* 7. PATIENT VISIT MEASUREMENTS & TRAJECTORY HISTORY TABLE */}
      <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface', boxShadow: 'sm' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography level="title-md" startDecorator={<CalendarMonth color="primary" />} sx={{ fontWeight: 800 }}>
              Patient Historical Visit Measurements Log ({plotter.name} — {plotter.mrdNo})
            </Typography>
            <Typography level="body-xs" sx={{ color: 'text.secondary' }}>
              Tracks previous visit vitals trajectory on all percentile graphs. Click "Record New Patient Visit Vitals" to add a new visit.
            </Typography>
          </Box>

          <Button
            size="sm"
            variant="solid"
            color="primary"
            startDecorator={<Add />}
            onClick={() => setIsAddVisitModalOpen(true)}
            sx={{ fontWeight: 700 }}
          >
            Add Visit Entry
          </Button>
        </Box>

        <Table
          borderAxis="bothBetween"
          hoverRow
          sx={{
            borderRadius: 'lg',
            overflow: 'hidden',
            '& th': {
              bgcolor: `${gender === 'GIRL' ? '#831843' : '#0F172A'} !important`,
              color: '#ffffff !important',
              fontWeight: 800
            }
          }}
        >
          <thead>
            <tr>
              <th style={{ width: '8%', textAlign: 'center' }}>Visit #</th>
              <th style={{ width: '15%' }}>Visit Date</th>
              <th style={{ width: '12%', textAlign: 'center' }}>Age (Months)</th>
              <th style={{ width: '15%', textAlign: 'center' }}>Head Circ (cm)</th>
              <th style={{ width: '15%', textAlign: 'center' }}>Height (cm)</th>
              <th style={{ width: '15%', textAlign: 'center' }}>Weight (kg)</th>
              <th style={{ width: '10%', textAlign: 'center' }}>BMI</th>
              <th style={{ width: '10%', textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {currentPatientVisits.map((v, idx) => {
              const bmi = v.heightCm > 0 ? Math.round((v.weightKg / ((v.heightCm / 100) ** 2)) * 10) / 10 : '-';
              const headPct = v.head_percentile || calculatePercentile(v.headCircCm, v.ageMonths, hcData);
              const heightPct = v.height_percentile || calculatePercentile(v.heightCm, v.ageMonths, heightData);
              const weightPct = v.weight_percentile || calculatePercentile(v.weightKg, v.ageMonths, weightData);
              const bmiStatus = calculateBmiQuickStatus(v.heightCm, v.weightKg, gender === 'GIRL');

              return (
                <tr key={v.id || idx}>
                  <td style={{ textAlign: 'center', fontWeight: 800 }}>#{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{v.date || 'Intake Visit'}</td>
                  <td style={{ textAlign: 'center', fontWeight: 700 }}>{v.ageMonths === 0 ? 'Birth' : `${v.ageMonths}m`}</td>
                  <td style={{ textAlign: 'center' }}>
                    <Typography level="body-xs" sx={{ fontWeight: 800, color: genderColor }}>{v.headCircCm} cm</Typography>
                    <Chip size="xs" variant="soft" color="primary" sx={{ fontWeight: 800, mt: 0.3 }}>{headPct}</Chip>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <Typography level="body-xs" sx={{ fontWeight: 800, color: '#10B981' }}>{v.heightCm} cm</Typography>
                    <Chip size="xs" variant="soft" color="success" sx={{ fontWeight: 800, mt: 0.3 }}>{heightPct}</Chip>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <Typography level="body-xs" sx={{ fontWeight: 800, color: '#F59E0B' }}>{v.weightKg} kg</Typography>
                    <Chip size="xs" variant="soft" color="warning" sx={{ fontWeight: 800, mt: 0.3 }}>{weightPct}</Chip>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <Typography level="body-xs" sx={{ fontWeight: 800, color: '#EC4899' }}>{bmi}</Typography>
                    <Chip size="xs" variant="soft" color={bmiStatus.includes('Obese') ? 'danger' : bmiStatus.includes('Overweight') ? 'warning' : bmiStatus.includes('Underweight') ? 'neutral' : 'success'} sx={{ fontWeight: 800, mt: 0.3 }}>{bmiStatus}</Chip>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <IconButton size="sm" color="danger" variant="plain" onClick={() => handleDeleteVisit(v.id)}>
                      <Delete sx={{ fontSize: 18 }} />
                    </IconButton>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>

      {/* ========================================== */}
      {/* 8. MODAL: RECORD NEW PATIENT VISIT VITALS */}
      {/* ========================================== */}
      <AddGrowthVisitModal
        open={isAddVisitModalOpen}
        onClose={() => setIsAddVisitModalOpen(false)}
        plotter={plotter}
        newVisitData={newVisitData}
        setNewVisitData={setNewVisitData}
        onSave={handleAddNewVisit}
        isSavingVisit={isSavingVisit}
      />

    </Box>
  );
}
