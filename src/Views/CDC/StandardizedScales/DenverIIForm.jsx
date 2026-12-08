import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Button, Divider, Input, Modal, ModalDialog, ModalClose, IconButton,
  Card, Grid, Textarea, FormLabel, FormControl, Table, Avatar, Chip,
  Tabs, TabList, Tab
} from '@mui/joy';
import {
  Person, LocalHospital,
  History, Print, CheckCircle, Search, TextSnippet, RotateLeft, Download, BarChart, Edit, ShowChart,
  ZoomIn, ZoomOut, Fullscreen, RestartAlt, AutoAwesome
} from '@mui/icons-material';
import DenverIIPdfDocument from './DenverIIPdfDocument';
import { useCDC } from '../CDCContext';
import { succesNofity, warningNofity, EmpauthId } from '../../Constant/Constant';
import SelectPatientRecord from '../components/SelectPatientRecord';
import DoctorEmployeeSelect from '../Masters/DoctorEmployeeSelect';
import {
  useDenverAssessmentsByDate,
  useAssignedPatientsFormatted,
  useDoctorEmployees
} from '../../../commonApi/commonApi';
import {
  extractPatientDemographics, isPatientUnder2Years,
  getAppropriateAssessmentAge, validateDobAndEdd
} from '../utils/patientUtils';
import { exportAndDownloadPdf } from '../utils/pdfExportUtils';
import {
  DENVER_ITEMS, SECTORS_CONFIG, TOTAL_CHART_ROWS,
  getDenverAgePct, calculateDenverScore,
  selectDenverMilestonesForAge
} from './denverData';
import {
  DenverFormHeader,
  DenverChart
} from './DenverChartComponents';
import GrossMotorChart from './GrossMotorChart';

/**
 * Denver II Age-to-X Coordinate Conversion Function
 * Converts child's age or developmental boundary in months (0-72) into the chart's exact horizontal percentage (0-100%)
 * using the verified 12-column piecewise continuous time scale.
 */
export const ageToX = (ageInMonths) => {
  return getDenverAgePct(ageInMonths);
};

/**
 * Calculates exact horizontal coordinates and bar width metrics for any test-item bar:
 * itemWidth = endPositionX - startPositionX
 */
export const calculateItemBarCoordinates = (item) => {
  const left = ageToX(item.p25);
  const right = ageToX(item.p90);
  const width = +(right - left).toFixed(4);

  const p50X = ageToX(item.p50);
  const p75X = ageToX(item.p75);

  const whiteWidth = +(p75X - left).toFixed(4);
  const whiteRatio = width > 0 ? +((whiteWidth / width) * 100).toFixed(2) : 0;
  const p50TickRatio = whiteWidth > 0 ? +(((p50X - left) / whiteWidth) * 100).toFixed(2) : 0;
  const isWideEnoughForInBar = whiteWidth >= 5.0 && width >= 6.8;
  const isLabelOnLeft = left >= 38;

  return {
    left,
    right,
    width,
    p50X,
    p75X,
    whiteRatio,
    p50TickRatio,
    isWideEnoughForInBar,
    isLabelOnLeft
  };
};

// Initial form state
const INITIAL_FORM_STATE = {
  // Demographics
  name: '',
  mrdNo: '',
  dob: '',
  edd: '',
  date: new Date().toISOString().split('T')[0],
  ageMonths: '',
  ageYears: '',
  gender: '',
  informant: '',

  // Scores map: { [itemId]: 'P' | 'F' | 'R' | 'NO' }
  scores: {},

  // Test Behavior
  testNumber: '1st',
  typical: 'Yes',
  compliance: 'Always Complies',
  interest: 'Alert',
  fearfulness: 'None',
  attention: 'Appropriate',

  // Behavior Checkbox grid for iterations (1st, 2nd, 3rd)
  behaviorMatrix: {
    typical: { yes: [true, false, false], no: [false, false, false] },
    compliance: { always: [true, false, false], usually: [false, false, false], rarely: [false, false, false] },
    interest: { alert: [true, false, false], somewhat: [false, false, false], seriously: [false, false, false] },
    fearfulness: { none: [true, false, false], mild: [false, false, false], extreme: [false, false, false] },
    attention: { appropriate: [true, false, false], somewhat: [false, false, false], very: [false, false, false] }
  },

  // Assessment Summary
  testResult: '',
  remarks: '',
  em_id: null,
  examinerName: '',
  signature: ''
};

export default function DenverIIForm() {
  const { submittedDenverAssessments, saveDenverForm, patients } = useCDC();

  // Tab State: 0 = Create Chart Assessment, 1 = Saved Submissions
  const [activeSubTab, setActiveSubTab] = useState(0);

  // Form State
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [showAgeLine, setShowAgeLine] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Doctor / Physician Employee list for examiner dropdown (matching LEST/TDSC)
  const { data: doctorEmpList = [] } = useDoctorEmployees();

  // Resolve selected employee ID from form.em_id or match from examinerName for existing records
  const selectedEmId = useMemo(() => {
    if (form.em_id) {
      const match = doctorEmpList.find(e => Number(e.em_id) === Number(form.em_id));
      return match ? match.em_id : form.em_id;
    }
    if (form.examinerName) {
      const match = doctorEmpList.find(
        e => e.em_name?.trim().toLowerCase() === form.examinerName?.trim().toLowerCase()
      );
      return match ? match.em_id : null;
    }
    return null;
  }, [form.em_id, form.examinerName, doctorEmpList]);

  // Modals & Search
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Exact Measurements Reference Table Modal State
  const [isMeasurementsModalOpen, setIsMeasurementsModalOpen] = useState(false);
  const [measurementsSectorTab, setMeasurementsSectorTab] = useState('ALL');
  const [measurementsSearch, setMeasurementsSearch] = useState('');

  const filteredMeasurementsItems = useMemo(() => {
    return DENVER_ITEMS.filter(item => {
      const sectorMatch = measurementsSectorTab === 'ALL' || item.sector === measurementsSectorTab;
      const query = measurementsSearch.trim().toLowerCase();
      const searchMatch = !query ||
        item.name.toLowerCase().includes(query) ||
        String(item.quest_slno).includes(query) ||
        item.sector.toLowerCase().includes(query);
      return sectorMatch && searchMatch;
    });
  }, [measurementsSectorTab, measurementsSearch]);

  const handleExportMeasurementsCsv = () => {
    const headers = [
      'Item #',
      'Sector',
      'Milestone Item Name',
      'Pass by Report (R)',
      'Footnote',
      '25% Age (p25 mo)',
      '50% Median (p50 mo)',
      '75% Age (p75 mo)',
      '90% Age (p90 mo)',
      'White Bar Span (mo)',
      'White Bar Width (mm)',
      'Blue Bar Span (mo)',
      'Blue Bar Width (mm)',
      'Total Milestone Span (mo)',
      'Calibrated Bar Width (mm, A4)'
    ];
    const rows = DENVER_ITEMS.map(item => [
      item.quest_slno,
      `"${item.sector}"`,
      `"${item.name}"`,
      item.report ? 'Yes (R)' : 'No',
      item.footnote || '-',
      item.p25,
      item.p50,
      item.p75,
      item.p90,
      item.whiteSpan,
      item.whiteWidthMm,
      item.blueSpan,
      item.blueWidthMm,
      item.totalSpan,
      item.widthMm
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Denver_II_Exact_Measurements_125_Items.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fetch assigned patient details by date filter
  const [assignedPatientDateFilter, setAssignedPatientDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const { assignedPatients = [] } = useAssignedPatientsFormatted(assignedPatientDateFilter);

  // Fetch saved Denver II assessments from backend table therapy_denver_scale
  const [historyDateFilter, setHistoryDateFilter] = useState('');
  const { data: dbDenverAssessments = [] } = useDenverAssessmentsByDate(historyDateFilter, historyDateFilter);

  const allSubmissions = useMemo(() => {
    return (dbDenverAssessments && dbDenverAssessments.length > 0) ? dbDenverAssessments : (submittedDenverAssessments || []);
  }, [dbDenverAssessments, submittedDenverAssessments]);

  const filteredHistory = useMemo(() => {
    return (allSubmissions || []).filter(item => {
      const q = historySearchQuery.toLowerCase();
      const nameMatch = (item.name || item.patient_name || item.pt_name || '').toLowerCase().includes(q);
      const mrdMatch = (item.mrdNo || item.mrd_no || item.pt_no || '').toLowerCase().includes(q);
      const dateMatch = !historyDateFilter || (item.date || item.assessment_date || '').includes(historyDateFilter);
      return (nameMatch || mrdMatch) && dateMatch;
    });
  }, [allSubmissions, historySearchQuery, historyDateFilter]);

  // Dynamic clinical scoring calculation
  const scoreResults = useMemo(() => {
    return calculateDenverScore(form.scores, DENVER_ITEMS, form.ageMonths || 0);
  }, [form.scores, form.ageMonths]);

  // Check if a value is present in the Age Line Position
  const hasAgeLineValue = Boolean(
    form.ageMonths !== '' &&
    form.ageMonths !== null &&
    form.ageMonths !== undefined &&
    String(form.ageMonths).trim() !== '' &&
    !isNaN(Number(form.ageMonths))
  );

  // Demographic & patient selection
  const handleSelectPatientFromSearch = (patientId, passedTarget = null) => {
    setSelectedPatientId(patientId);
    const target = passedTarget ||
      (assignedPatients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId)) ||
      (patients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId));

    if (target) {
      const demo = extractPatientDemographics(target);
      const appropriate = getAppropriateAssessmentAge({
        dob: demo.dob,
        edd: demo.edd,
        ageYears: demo.ageYears,
        ageMonths: demo.ageMonths,
        assessmentDate: form.date
      });

      const ageInMonths = appropriate.totalMonths || demo.totalAgeMonths || demo.ageMonths || 24;
      let initialEmId = null;
      let initialExaminer = '';
      if (demo.doctorName) {
        initialExaminer = demo.doctorName;
        const match = doctorEmpList.find(e => e.em_name?.trim().toLowerCase() === demo.doctorName.trim().toLowerCase());
        if (match) initialEmId = match.em_id;
      } else if (form.examinerName) {
        initialExaminer = form.examinerName;
        initialEmId = form.em_id || null;
      }

      // Auto-select Normal ('P') by default for milestones through which the Age line passes
      const defaultScores = selectDenverMilestonesForAge(ageInMonths, {});

      setForm(prev => ({
        ...prev,
        assignment_id: demo.assignmentId,
        name: demo.name,
        mrdNo: demo.mrdNo,
        dob: demo.dob,
        edd: demo.edd,
        gender: demo.gender,
        ageYears: demo.ageYears,
        ageMonths: ageInMonths,
        informant: demo.informant,
        em_id: initialEmId,
        examinerName: initialExaminer,
        scores: defaultScores
      }));
      setShowAgeLine(true);
      succesNofity(`Loaded child details for ${demo.name} (${ageInMonths} mos)`);
    }
  };

  const handleInputChange = (field, val) => {
    setForm(prev => {
      let updatedScores = prev.scores;
      if (field === 'ageMonths') {
        const num = Number(val);
        if (val !== '' && !isNaN(num) && num > 0) {
          updatedScores = selectDenverMilestonesForAge(num, prev.scores);
        } else {
          updatedScores = selectDenverMilestonesForAge(0, prev.scores);
        }
      }
      return { ...prev, [field]: val, scores: updatedScores };
    });
  };

  // Cycle item score: NO -> P -> F -> R -> NO
  const handleToggleItemScore = (itemId) => {
    setForm(prev => {
      const current = prev.scores[itemId] || 'NO';
      let next = 'P';
      if (current === 'NO' || current === 'N/O') next = 'P';
      else if (current === 'P') next = 'F';
      else if (current === 'F') next = 'R';
      else if (current === 'R') next = 'NO';

      const updatedScores = { ...prev.scores, [itemId]: next };
      return { ...prev, scores: updatedScores };
    });
  };

  // Direct set score for popover/tooltip
  const handleSetScore = (itemId, scoreVal, e) => {
    if (e) e.stopPropagation();
    setForm(prev => ({
      ...prev,
      scores: { ...prev.scores, [itemId]: scoreVal }
    }));
  };

  // Auto calculate result
  const handleCalculateResult = () => {
    const domainSummary = (scoreResults.domainResults || [])
      .map(d => `${d.title}: ${d.result}`)
      .join(' | ');
    setForm(prev => ({ ...prev, testResult: domainSummary }));
    succesNofity(`Scored Denver II Domains: ${domainSummary}`);
  };

  // Reset chart form
  const handleReset = () => {
    setForm(INITIAL_FORM_STATE);
    setSelectedPatientId('');
    setShowAgeLine(true);
    succesNofity("Denver II Chart reset successfully.");
  };

  // Reload saved assessment back into interactive chart
  const handleLoadRecordToGraph = (rec) => {
    const mappedScores = rec.scores || {};
    const matchedDoc = doctorEmpList.find(
      e => e.em_name?.trim().toLowerCase() === (rec.examinerName || rec.assessed_by || '').trim().toLowerCase()
    );

    setForm({
      assignment_id: rec.assignment_id || null,
      denver_id: rec.denver_id || rec.id || null,
      name: rec.name || rec.patient_name || rec.pt_name || '',
      mrdNo: rec.mrdNo || rec.mrd_no || rec.pt_no || '',
      dob: rec.dob || rec.ptd_dob || '',
      edd: rec.edd || '',
      date: rec.date || rec.assessment_date || new Date().toISOString().split('T')[0],
      ageMonths: rec.ageMonths || rec.age_in_months || 24,
      ageYears: rec.ageYears || rec.age_years || Math.floor((Number(rec.ageMonths || rec.age_in_months) || 0) / 12),
      gender: rec.gender || rec.ptc_sex || '',
      informant: rec.informant || '',
      scores: mappedScores,
      testNumber: rec.testNumber || rec.test_number || '1st',
      typical: rec.typical || 'Yes',
      compliance: rec.compliance || 'Always Complies',
      interest: rec.interest || 'Alert',
      fearfulness: rec.fearfulness || 'None',
      attention: rec.attention || 'Appropriate',
      behaviorMatrix: rec.behaviorMatrix || INITIAL_FORM_STATE.behaviorMatrix,
      testResult: rec.testResult || rec.test_result || '',
      remarks: rec.remarks || '',
      examinerName: rec.examinerName || rec.assessed_by || '',
      em_id: rec.em_id || matchedDoc?.em_id || null,
      signature: rec.signature || rec.examiner_signature || ''
    });
    setShowAgeLine(true);
    setActiveSubTab(0);
    succesNofity(`Loaded ${rec.name || rec.patient_name || 'Patient'}'s Denver II chart!`);
  };

  // Submit & Save Denver II to backend database
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;
    if (!form.name || !form.mrdNo) {
      warningNofity("Please select a child patient and verify MRD Number before saving Denver II form.");
      return;
    }

    const dateVal = validateDobAndEdd({
      dob: form.dob,
      edd: form.edd,
      ageYears: form.ageYears,
      ageMonths: form.ageMonths,
      assessmentDate: form.date
    });
    if (!dateVal.isValid) {
      warningNofity(dateVal.error);
      return;
    }

    // Construct questionDetails for therapy_denver_details insertion
    const questionDetails = [];
    DENVER_ITEMS.forEach(item => {
      const itemScore = form.scores[item.id];
      if (itemScore && itemScore !== 'NO') {
        questionDetails.push({
          quest_slno: item.quest_slno,
          item_id: String(item.id),
          sector_name: item.sector,
          score: itemScore
        });
      }
    });

    const calculatedRes = form.testResult || scoreResults.classification;

    const payload = {
      ...form,
      testResult: calculatedRes,
      assessed_by: form.examinerName || '',
      em_id: form.em_id || null,
      questionDetails,
      created_by: EmpauthId(),
      edited_by: EmpauthId()
    };

    try {
      setIsSubmitting(true);
      await saveDenverForm(payload);
      setForm(INITIAL_FORM_STATE);
      setSelectedPatientId('');
      setActiveSubTab(1); // Navigate to saved submissions tab
    } catch (err) {
      console.error("Error saving Denver II form:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Export PDF Report
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const sectorsMap = {};
      SECTORS_CONFIG.forEach(sec => {
        sectorsMap[sec.key] = {
          title: sec.title,
          items: sec.items.map(it => ({
            id: it.id,
            quest_slno: it.quest_slno,
            name: it.name,
            start: it.p25,
            end: it.p90,
            report: it.report,
            footnote: it.footnote
          }))
        };
      });

      await exportAndDownloadPdf(
        <DenverIIPdfDocument
          demo={form}
          sectors={sectorsMap}
          scores={form.scores}
          testResult={form.testResult || scoreResults.classification}
          remarks={form.remarks}
          examinerName={form.examinerName}
          signature={form.signature}
        />,
        `Denver_II_Report_${(form.name || 'Patient').replace(/\s+/g, '_')}_${form.date}.pdf`
      );
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Handle behavior checkbox change
  const handleToggleBehaviorCheck = (category, subOption, colIdx) => {
    setForm(prev => {
      const currentVal = prev.behaviorMatrix[category]?.[subOption]?.[colIdx];
      const updatedCategory = { ...prev.behaviorMatrix[category] };
      // uncheck other options in the same column for radio-like behavior
      Object.keys(updatedCategory).forEach(opt => {
        const arr = [...updatedCategory[opt]];
        arr[colIdx] = opt === subOption ? !currentVal : false;
        updatedCategory[opt] = arr;
      });

      return {
        ...prev,
        behaviorMatrix: {
          ...prev.behaviorMatrix,
          [category]: updatedCategory
        }
      };
    });
  };

  // Renders the authentic Denver II chart sheet
  const renderDenverChartSheet = (isModal = false) => {
    return (
      <Box
        sx={{
          bgcolor: '#FFFFFF',
          color: '#0F172A',
          border: '2px solid #0F172A',
          borderRadius: '4px',
          p: { xs: 1.5, sm: 2.5 },
          fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
          position: 'relative',
          boxShadow: isModal ? 'none' : '0 4px 20px rgba(0,0,0,0.08)'
        }}
      >
        {/* ==================== 1. SHEET TOP HEADER ==================== */}
        <DenverFormHeader form={form} onInputChange={handleInputChange} />

        {/* ==================== 2. VECTOR SVG DEVELOPMENTAL MATRIX ==================== */}
        <Box sx={{ position: 'relative', mt: 1.5, border: '1.5px solid #0F172A', bgcolor: '#FFFFFF', overflow: 'hidden' }}>
          <DenverChart
            form={form}
            ageMonths={form.ageMonths}
            showAgeLine={showAgeLine && Boolean(form.ageMonths)}
            onToggleScore={handleToggleItemScore}
            onSetScore={handleSetScore}
            onToggleBehaviorCheck={handleToggleBehaviorCheck}
            onInputChange={handleInputChange}
            interactive={true}
          />
        </Box>

        {/* ==================== 3. SHEET FOOTER & COPYRIGHT ==================== */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 1.5 }}>
          <Typography sx={{ fontSize: '0.62rem', color: '#64748B', fontStyle: 'italic', lineHeight: 1.4, textAlign: 'right' }}>
            ©1969, 1989, 1990 W. K. Frankenburg and J. B. Dodds ©1978 W. K. Frankenburg ©2009 Wilhelmine R. Frankenburg
          </Typography>
        </Box>
      </Box>
    );
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pb: 4 }}>

      {/* Top Banner Header & Sub-tabs */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography level="h3" startDecorator={<BarChart color="primary" sx={{ fontSize: 32 }} />} sx={{ fontWeight: 800 }}>
            Denver II (DDST) Developmental Screening Chart
          </Typography>
          <Typography level="body-sm" color="neutral">
            Standardized Developmental Assessment • Personal-Social, Fine Motor, Language, and Gross Motor Sectors
          </Typography>
        </Box>

        <Tabs
          value={activeSubTab}
          onChange={(e, val) => setActiveSubTab(val)}
          sx={{ bgcolor: 'transparent' }}
        >
          <TabList sx={{ bgcolor: 'background.level1', p: 0.5, borderRadius: 'lg' }}>
            <Tab disableIndicator variant={activeSubTab === 0 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'md', fontWeight: 600 }}>
              <Edit sx={{ mr: 0.5, fontSize: 18 }} /> Denver II Chart
            </Tab>
            <Tab disableIndicator variant={activeSubTab === 1 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'md', fontWeight: 600 }}>
              <History sx={{ mr: 0.5, fontSize: 18 }} /> Saved Submissions ({allSubmissions?.length || 0})
            </Tab>
          </TabList>
        </Tabs>
      </Box>

      <Divider />

      {activeSubTab === 0 ? (
        /* ==================== CREATE DENVER II CHART VIEW ==================== */
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

          {/* Section 1: Child Intake Header & Age Line Position */}
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'sm' }}>
            <Typography level="title-md" startDecorator={<Person color="primary" />} sx={{ fontWeight: 800, mb: 1.5 }}>
              1. Child Intake & Assessment Parameters
            </Typography>

            <Box sx={{ mb: 2 }}>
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
                  setForm(INITIAL_FORM_STATE);
                }}
              />
            </Box>

            <Grid container spacing={2}>
              <Grid xs={12} sm={6} md={3}>
                <FormControl required>
                  <FormLabel>Child's Name</FormLabel>
                  <Input
                    placeholder="Enter child's full name"
                    value={form.name}
                    onChange={e => handleInputChange('name', e.target.value)}
                    sx={{ borderRadius: 'md', fontWeight: 700 }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2.5}>
                <FormControl required>
                  <FormLabel>MRD Number</FormLabel>
                  <Input
                    placeholder="e.g. P-00083148"
                    value={form.mrdNo}
                    onChange={e => handleInputChange('mrdNo', e.target.value)}
                    sx={{ borderRadius: 'md', fontWeight: 700 }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2}>
                <FormControl>
                  <FormLabel>Date of Birth</FormLabel>
                  <Input
                    type="date"
                    value={form.dob || ''}
                    readOnly
                    sx={{ borderRadius: 'md', bgcolor: 'background.level1' }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2}>
                <FormControl>
                  <FormLabel>
                    EDD {isPatientUnder2Years({ ageYears: form.ageYears, ageMonths: form.ageMonths, dob: form.dob }) ? (
                      <Typography component="span" level="body-xs" color="primary" sx={{ fontWeight: 600 }}>(&lt; 2 yrs)</Typography>
                    ) : (
                      <Typography component="span" level="body-xs" color="neutral">(Optional)</Typography>
                    )}
                  </FormLabel>
                  <Input
                    type="date"
                    value={form.edd || ''}
                    readOnly
                    sx={{ borderRadius: 'md', bgcolor: 'background.level1' }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2.5}>
                <FormControl required>
                  <FormLabel>Age Line Position (Months)</FormLabel>
                  <Input
                    type="number"
                    value={form.ageMonths}
                    onChange={e => handleInputChange('ageMonths', e.target.value)}
                    endDecorator="mos"
                    sx={{ borderRadius: 'md', fontWeight: 900, color: '#DC2626' }}
                  />
                </FormControl>
              </Grid>
            </Grid>
          </Card>

          {/* Section 2: DENVER II GRAPHICAL SCREENING CHART (Language & Gross Motor) */}
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'sm' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography level="title-md" startDecorator={<BarChart color="primary" />} sx={{ fontWeight: 800, color: '#0F172A' }}>
                  DENVER II GRAPHICAL SCREENING CHART (125 MILESTONES)
                </Typography>
                <Chip color="primary" variant="soft" size="sm" sx={{ fontWeight: 800 }}>
                  Excel Scale: 15.0 cm (150 mm)
                </Chip>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Button
                  size="sm"
                  variant="soft"
                  color="neutral"
                  startDecorator={<RotateLeft />}
                  onClick={handleReset}
                >
                  Reset Scores
                </Button>
              </Box>
            </Box>

            <Typography level="body-xs" color="neutral" sx={{ mb: 1.5 }}>
              📐 <b>Excel Measurement Calibration:</b> Displays all 4 Denver II sectors: <b>PERSONAL - SOCIAL (25 Milestones, 81 mm)</b>, <b>FINE MOTOR - ADAPTIVE (29 Milestones, 97 mm)</b>, <b>LANGUAGE (39 Milestones, 121 mm)</b>, and <b>GROSS MOTOR (32 Milestones, 115 mm)</b> progressing from bottom-to-top across the unified 15.0 cm geometric scale. Click any bar to cycle score: <b>Pass (P) → Fail (F) → Refusal (R) → Unassessed (NO)</b>.
            </Typography>

            {/* Render GrossMotorChart with live form scores and age guideline */}
            <GrossMotorChart
              scores={form.scores}
              onToggleScore={handleToggleItemScore}
              ageMonths={form.ageMonths}
              showAgeLine={showAgeLine && Boolean(form.ageMonths)}
              interactive={true}
            />
          </Card>

          {/* Section 3: CLINICAL SCORING & FINAL IMPRESSION */}
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'sm' }}>
            <Typography level="title-md" startDecorator={<TextSnippet color="primary" />} sx={{ fontWeight: 800, mb: 2 }}>
              3. Clinical Scoring & Physician Sign-off
            </Typography>

            {/* Four Developmental Domains Assessment Results - conditionally displayed when Age Line Position is present */}
            {hasAgeLineValue && (
              <Box sx={{ p: 2, bgcolor: 'background.level1', borderRadius: 'lg', mb: 2.5, border: '1px solid #E2E8F0' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                  <Box>
                    <Typography level="title-sm" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      Developmental Domain Assessment Results
                    </Typography>
                    <Typography level="body-xs" sx={{ color: '#64748B' }}>
                      Individually evaluated based on milestones crossed by the Age Line ({form.ageMonths} mos)
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="sm"
                      variant="outlined"
                      color="primary"
                      startDecorator={<ShowChart />}
                      onClick={() => setIsMeasurementsModalOpen(true)}
                      sx={{ fontWeight: 800 }}
                    >
                      📐 Exact Measurements (125 Items)
                    </Button>
                    <Button size="sm" variant="soft" color="primary" startDecorator={<AutoAwesome />} onClick={handleCalculateResult}>
                      Auto Calculate Result
                    </Button>
                  </Box>
                </Box>

                <Grid container spacing={1.5}>
                  {(scoreResults.domainResults || []).map((dom) => {
                    const isCaution = dom.result === 'Caution';
                    const isSuspect = dom.result === 'Suspect';

                    const cardBorderColor = isSuspect ? '#FCA5A5' : isCaution ? '#93C5FD' : '#A7F3D0';
                    const cardBg = isSuspect ? '#FEF2F2' : isCaution ? '#F0F9FF' : '#F0FDF4';
                    const chipColor = isSuspect ? 'danger' : isCaution ? 'primary' : 'success';

                    return (
                      <Grid key={dom.key} xs={12} sm={6} md={3}>
                        <Box
                          sx={{
                            p: 1.5,
                            bgcolor: cardBg,
                            borderRadius: 'md',
                            border: `1.5px solid ${cardBorderColor}`,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            height: '100%',
                            minHeight: '92px'
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                            <Typography level="title-sm" sx={{ fontWeight: 800, color: '#0F172A' }}>
                              {dom.title}
                            </Typography>
                            <Chip
                              color={chipColor}
                              variant="solid"
                              size="sm"
                              sx={{
                                fontWeight: 900,
                                fontSize: '0.8rem',
                                px: 1,
                                bgcolor: dom.badgeBg
                              }}
                            >
                              {dom.result}
                            </Chip>
                          </Box>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 'auto' }}>
                            <Typography level="body-xs" sx={{ color: '#475569', fontWeight: 600 }}>
                              Age Line: {dom.whiteIntersected || 0} White, {dom.blueIntersected || 0} Blue
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              <Typography level="body-xs" sx={{ color: '#059669', fontWeight: 600 }}>
                                Pass: {dom.passes}
                              </Typography>
                              {dom.cautions > 0 && (
                                <Typography level="body-xs" sx={{ color: '#0284C7', fontWeight: 700 }}>
                                  Caution: {dom.cautions}
                                </Typography>
                              )}
                              {dom.delays > 0 && (
                                <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: 700 }}>
                                  Delay: {dom.delays}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            )}

            {/* Clinical Impression & Referral Notes */}
            <Grid container spacing={2}>
              <Grid xs={12}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 700 }}>Overall Assessment Classification</FormLabel>
                  <Input
                    placeholder="e.g. Normal Development / Suspect / Questionable"
                    value={form.testResult || scoreResults.classification}
                    onChange={e => handleInputChange('testResult', e.target.value)}
                    sx={{ borderRadius: 'md', fontWeight: 700 }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 700 }}>Clinical Impression & Referral Notes</FormLabel>
                  <Textarea
                    minRows={3}
                    placeholder="Enter clinical notes, delays detected, follow-up or referral recommendations (e.g. Speech Therapy, Physiotherapy, Re-screen in 3 months)..."
                    value={form.remarks}
                    onChange={e => handleInputChange('remarks', e.target.value)}
                    sx={{ borderRadius: 'md' }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6}>
                <DoctorEmployeeSelect
                  label="Examiner / Physician Name"
                  placeholder="Select Dr. / Examiner..."
                  value={selectedEmId}
                  onChange={(val, selectedEmp) => {
                    const docName = selectedEmp?.em_name || '';
                    handleInputChange('em_id', val || null);
                    handleInputChange('examinerName', docName);
                  }}
                  required
                  size="md"
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 2.5 }} />

            {/* Bottom Actions */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                color="primary"
                loading={isGeneratingPdf}
                startDecorator={<Download />}
                onClick={handleDownloadPdf}
              >
                Download PDF Report
              </Button>
              <Button
                variant="soft"
                color="neutral"
                startDecorator={<Print />}
                onClick={() => setIsPreviewOpen(true)}
              >
                Print Preview
              </Button>
              <Button
                variant="solid"
                color="success"
                loading={isSubmitting}
                disabled={isSubmitting}
                startDecorator={<CheckCircle />}
                onClick={handleSubmit}
                sx={{ fontWeight: 700 }}
              >
                Save Denver II Chart Form
              </Button>
            </Box>
          </Card>

        </Box>
      ) : (
        /* ==================== SUBMISSIONS HISTORY VIEW ==================== */
        <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Typography level="title-lg" startDecorator={<History color="primary" />} sx={{ fontWeight: 800 }}>
              Saved Denver II Chart Records (therapy_denver_scale)
            </Typography>

            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
              <FormControl size="sm">
                <FormLabel sx={{ fontSize: '0.75rem', mb: 0.2 }}>Filter by Date</FormLabel>
                <Input
                  type="date"
                  size="sm"
                  value={historyDateFilter}
                  onChange={e => setHistoryDateFilter(e.target.value)}
                  sx={{ borderRadius: 'md' }}
                />
              </FormControl>

              <FormControl size="sm">
                <FormLabel sx={{ fontSize: '0.75rem', mb: 0.2 }}>Search Patient / MRD</FormLabel>
                <Input
                  size="sm"
                  placeholder="Search by Patient Name or MRD..."
                  startDecorator={<Search />}
                  value={historySearchQuery}
                  onChange={e => setHistorySearchQuery(e.target.value)}
                  sx={{ width: 240, borderRadius: 'md' }}
                />
              </FormControl>

              {(historySearchQuery || historyDateFilter) && (
                <Button
                  size="sm"
                  variant="soft"
                  color="neutral"
                  onClick={() => {
                    setHistorySearchQuery('');
                    setHistoryDateFilter('');
                  }}
                  sx={{ mt: 2 }}
                >
                  Clear Filters
                </Button>
              )}
            </Box>
          </Box>

          <Table variant="outlined" sx={{ '& th': { bgcolor: 'background.level1', fontWeight: 700 } }}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Patient Name</th>
                <th>MRD No</th>
                <th>Age Line</th>
                <th>Result</th>
                <th>Compliance</th>
                <th>Examiner</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '30px' }}>
                    <Typography level="body-sm" color="neutral">No saved Denver II chart assessments found.</Typography>
                  </td>
                </tr>
              ) : (
                filteredHistory.map(rec => (
                  <tr key={rec.id || rec.denver_id}>
                    <td>{rec.date || rec.assessment_date}</td>
                    <td style={{ fontWeight: 700 }}>{rec.name || rec.patient_name || rec.pt_name}</td>
                    <td><Chip size="sm" variant="soft">{rec.mrdNo || rec.mrd_no || rec.pt_no}</Chip></td>
                    <td>{rec.ageMonths || rec.age_in_months || 24} mos</td>
                    <td>
                      <Chip
                        size="sm"
                        color={
                          (rec.testResult || rec.test_result)?.includes('Suspect') ? 'danger' :
                            (rec.testResult || rec.test_result)?.includes('Questionable') ? 'warning' : 'success'
                        }
                      >
                        {rec.testResult || rec.test_result || 'Normal'}
                      </Chip>
                    </td>
                    <td>{rec.compliance || '-'}</td>
                    <td>{rec.examinerName || rec.assessed_by || '-'}</td>
                    <td>
                      <Button
                        size="sm"
                        variant="solid"
                        color="primary"
                        startDecorator={<ShowChart />}
                        onClick={() => handleLoadRecordToGraph(rec)}
                      >
                        View Graph Chart
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card>
      )}

      {/* ==================== EXACT MEASUREMENTS REFERENCE TABLE MODAL ==================== */}
      <Modal open={isMeasurementsModalOpen} onClose={() => setIsMeasurementsModalOpen(false)}>
        <ModalDialog
          variant="outlined"
          sx={{
            width: '96vw',
            maxWidth: '1360px',
            maxHeight: '94vh',
            p: { xs: 2, sm: 3 },
            borderRadius: 'xl',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <ModalClose />

          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2, pr: 4, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography level="h4" startDecorator={<ShowChart color="primary" sx={{ fontSize: 28 }} />} sx={{ fontWeight: 900, color: '#0F172A' }}>
                Denver II Exact Normative Measurements (All 125 Items)
              </Typography>
              <Typography level="body-sm" color="neutral" sx={{ mt: 0.5 }}>
                Exact developmental age norms in months for <b>White Bar ($P_{25} \to P_{75}$)</b>, <b>50% Median Tick ($P_{50}$)</b>, <b>Blue Bar ($P_{75} \to P_{90}$)</b>, and <b>Total Milestone Span ($P_{25} \to P_{90}$)</b>.
              </Typography>
            </Box>
            <Button
              size="sm"
              variant="solid"
              color="success"
              startDecorator={<Download />}
              onClick={handleExportMeasurementsCsv}
              sx={{ fontWeight: 800 }}
            >
              Export CSV Data (125 Items)
            </Button>
          </Box>

          {/* KPI Overview Chips */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            <Chip size="sm" color="neutral" variant="soft" sx={{ fontWeight: 700 }}>
              Total Standardized Items: <b>125</b>
            </Chip>
            <Chip size="sm" color="primary" variant="soft" sx={{ fontWeight: 700 }}>
              Personal - Social: <b>25 items</b>
            </Chip>
            <Chip size="sm" color="success" variant="soft" sx={{ fontWeight: 700 }}>
              Fine Motor - Adaptive: <b>29 items</b>
            </Chip>
            <Chip size="sm" color="warning" variant="soft" sx={{ fontWeight: 700 }}>
              Language: <b>39 items</b>
            </Chip>
            <Chip size="sm" color="danger" variant="soft" sx={{ fontWeight: 700 }}>
              Gross Motor: <b>32 items</b>
            </Chip>
          </Box>

          {/* Filters & Search Toolbar */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
            <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap' }}>
              {[
                { key: 'ALL', label: 'All Sectors (125)' },
                { key: 'PERSONAL - SOCIAL', label: 'Personal - Social (25)' },
                { key: 'FINE MOTOR - ADAPTIVE', label: 'Fine Motor (29)' },
                { key: 'LANGUAGE', label: 'Language (39)' },
                { key: 'GROSS MOTOR', label: 'Gross Motor (32)' }
              ].map(tab => (
                <Button
                  key={tab.key}
                  size="sm"
                  variant={measurementsSectorTab === tab.key ? 'solid' : 'outlined'}
                  color="primary"
                  onClick={() => setMeasurementsSectorTab(tab.key)}
                  sx={{ fontWeight: 700, borderRadius: 'md', fontSize: '0.75rem' }}
                >
                  {tab.label}
                </Button>
              ))}
            </Box>

            <Input
              size="sm"
              placeholder="Search item name or #..."
              startDecorator={<Search />}
              value={measurementsSearch}
              onChange={(e) => setMeasurementsSearch(e.target.value)}
              sx={{ width: { xs: '100%', sm: 260 } }}
            />
          </Box>

          {/* Table with Exact Measurements & Visual Representation */}
          <Box sx={{ flex: 1, overflowY: 'auto', border: '1px solid #CBD5E1', borderRadius: 'md' }}>
            <Table stickyHeader hoverRow stripe="odd" sx={{ '& th': { bgcolor: '#F1F5F9', fontWeight: 800, fontSize: '0.72rem', color: '#0F172A' }, '& td': { fontSize: '0.73rem', py: 0.8 } }}>
              <thead>
                <tr>
                  <th style={{ width: 45, textAlign: 'center' }}>#</th>
                  <th style={{ width: 140 }}>Sector</th>
                  <th>Milestone Item Name</th>
                  <th style={{ width: 70, textAlign: 'center' }}>Pass (R)</th>
                  <th style={{ width: 65, textAlign: 'center' }}>25%</th>
                  <th style={{ width: 65, textAlign: 'center', color: '#2563EB' }}>50% Tick</th>
                  <th style={{ width: 65, textAlign: 'center' }}>75%</th>
                  <th style={{ width: 65, textAlign: 'center', color: '#0891B2' }}>90%</th>
                  <th style={{ width: 125, textAlign: 'center', backgroundColor: '#F8FAFC' }}>
                    ◻️ White Bar
                    <div style={{ fontSize: '0.62rem', fontWeight: 600, color: '#64748B' }}>p75 - p25 (Span)</div>
                  </th>
                  <th style={{ width: 125, textAlign: 'center', backgroundColor: '#E0F2FE' }}>
                    🔷 Blue Bar
                    <div style={{ fontSize: '0.62rem', fontWeight: 600, color: '#0284C7' }}>p90 - p75 (Span)</div>
                  </th>
                  <th style={{ width: 110, textAlign: 'center' }}>
                    Total Bar
                    <div style={{ fontSize: '0.62rem', fontWeight: 600, color: '#64748B' }}>p90 - p25</div>
                  </th>
                  <th style={{ width: 110, textAlign: 'center', backgroundColor: '#F0FDF4' }}>
                    Bar Width (mm)
                    <div style={{ fontSize: '0.62rem', fontWeight: 600, color: '#16A34A' }}>A4 Calibrated</div>
                  </th>
                  <th style={{ width: 160 }}>Graphical Representation</th>
                </tr>
              </thead>
              <tbody>
                {filteredMeasurementsItems.map(item => {
                  const totalM = Math.max(item.p90 - item.p25, 0.1);
                  const whiteRatio = ((item.p75 - item.p25) / totalM) * 100;
                  const p50Ratio = ((item.p50 - item.p25) / Math.max(item.p75 - item.p25, 0.1)) * 100;

                  return (
                    <tr key={`tbl_${item.id}`}>
                      <td style={{ textAlign: 'center', fontWeight: 800, color: '#64748B' }}>{item.quest_slno}</td>
                      <td style={{ fontWeight: 700, color: '#0F766E' }}>{item.sector}</td>
                      <td style={{ fontWeight: 800, color: '#0F172A' }}>
                        {item.name}
                        {item.footnote && (
                          <span style={{ marginLeft: 6, fontSize: '0.65rem', color: '#64748B', fontWeight: 600 }}>
                            (Footnote #{item.footnote})
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {item.report ? (
                          <Chip size="sm" color="primary" variant="soft" sx={{ fontSize: '0.65rem', fontWeight: 800 }}>R</Chip>
                        ) : (
                          <span style={{ color: '#94A3B8' }}>-</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{item.p25}m</td>
                      <td style={{ textAlign: 'center', fontWeight: 800, color: '#2563EB' }}>{item.p50}m</td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{item.p75}m</td>
                      <td style={{ textAlign: 'center', fontWeight: 800, color: '#0891B2' }}>{item.p90}m</td>
                      <td style={{ textAlign: 'center', fontWeight: 800, bgcolor: '#F8FAFC', color: '#0F172A' }}>
                        <div>{item.whiteSpan} mo</div>
                        <div style={{ fontSize: '0.62rem', color: '#64748B', fontWeight: 600 }}>({item.whiteWidthMm} mm)</div>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 800, bgcolor: '#F0F9FF', color: '#0284C7' }}>
                        <div>{item.blueSpan} mo</div>
                        <div style={{ fontSize: '0.62rem', color: '#0284C7', fontWeight: 600 }}>({item.blueWidthMm} mm)</div>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 800, color: '#334155' }}>
                        <div>{item.totalSpan} mo</div>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 900, color: '#16A34A', bgcolor: '#F0FDF4' }}>
                        {item.widthMm} mm
                      </td>
                      <td>
                        {/* Exact Proportional Mini Bar Preview */}
                        <Box sx={{ display: 'flex', height: 16, border: '1px solid #0F172A', borderRadius: '1px', width: '100%', bgcolor: '#FFFFFF', position: 'relative' }}>
                          <Box sx={{ width: `${whiteRatio}%`, height: '100%', bgcolor: '#FFFFFF', position: 'relative' }}>
                            {/* 50% Tick */}
                            <Box sx={{ position: 'absolute', left: `${p50Ratio}%`, top: 0, width: '1.5px', height: '6px', bgcolor: '#0F172A' }} />
                          </Box>
                          <Box sx={{ width: `${100 - whiteRatio}%`, height: '100%', bgcolor: '#70C8E8', borderLeft: '1px solid #0F172A' }} />
                        </Box>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </Box>
        </ModalDialog>
      </Modal>

      {/* ==================== PRINTABLE MEDICAL DOCUMENT PREVIEW MODAL ==================== */}
      <Modal open={isPreviewOpen} onClose={() => setIsPreviewOpen(false)}>
        <ModalDialog layout="center" sx={{ maxWidth: 940, width: '96%', maxHeight: '92vh', overflowY: 'auto', borderRadius: 'xl', p: 3 }}>
          <ModalClose />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography level="title-md" startDecorator={<Print color="primary" />} sx={{ fontWeight: 800 }}>
              Official Medical Document Preview
            </Typography>
            <Button
              variant="solid"
              color="primary"
              startDecorator={<Print />}
              onClick={() => window.print()}
            >
              Print Document
            </Button>
          </Box>

          <Box id="printable-denver-document">
            {/* Hospital Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #0F172A', pb: 1.5, mb: 2 }}>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <Avatar variant="solid" color="primary" sx={{ width: 44, height: 44, bgcolor: '#0F766E' }}>
                  <LocalHospital sx={{ fontSize: 28 }} />
                </Avatar>
                <Box>
                  <Typography sx={{ fontWeight: 900, color: '#0F766E', fontSize: '1rem', letterSpacing: '0.5px' }}>
                    TRAVANCORE MEDICAL COLLEGE HOSPITAL
                  </Typography>
                  <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569' }}>
                    Child Development Centre (CDC) • Standardized Developmental Screening
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography sx={{ fontWeight: 900, fontSize: '0.9rem', color: '#0F172A' }}>
                  DENVER II REPORT
                </Typography>
                <Typography sx={{ fontSize: '0.68rem', color: '#64748B' }}>
                  Doc ID: TMCH/CDC/DDST/008
                </Typography>
              </Box>
            </Box>

            {/* The Authentic Denver Sheet */}
            {renderDenverChartSheet(false)}

            {/* Clinical Signatures Block */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 3, pt: 2, borderTop: '1px solid #CBD5E1' }}>
              <Box>
                <Typography sx={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Assessment Date: {form.date}
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, mt: 0.5 }}>
                  Result: {form.testResult || scoreResults.classification}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 800 }}>
                  {form.examinerName || 'Assessing Physician'}
                </Typography>
                <Typography sx={{ fontSize: '0.7rem', color: '#64748B' }}>
                  Physician / Examiner
                </Typography>
              </Box>
            </Box>
          </Box>
        </ModalDialog>
      </Modal>

    </Box>
  );
}