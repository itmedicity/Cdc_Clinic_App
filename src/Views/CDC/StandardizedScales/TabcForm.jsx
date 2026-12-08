import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Button, Input, Grid, Card,
  Table, Chip, Select, Option, Avatar, IconButton,
  FormControl, FormLabel, LinearProgress, Tabs, TabList, Tab, Alert, Divider
} from '@mui/joy';
import {
  RotateLeft, Psychology, Check, Close,
  Download, FilterList, Search, Save,
  History, ShowChart, LocalHospital, Person
} from '@mui/icons-material';
import TabcPdfDocument from './TabcPdfDocument';
import { useCDC } from '../CDCContext';
import { succesNofity, warningNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import SelectPatientRecord from '../components/SelectPatientRecord';
import DoctorEmployeeSelect from '../Masters/DoctorEmployeeSelect';
import {
  useQuestionsByModuleName,
  useAssignedPatientsFormatted,
  useTabcAssessmentsByDate,
  saveTabcAssessmentApi,
  useDoctorEmployees
} from '../../../commonApi/commonApi';
import {
  extractPatientDemographics, isPatientUnder2Years,
  getAppropriateAssessmentAge, validateDobAndEdd
} from '../utils/patientUtils';
import { exportAndDownloadPdf } from '../utils/pdfExportUtils';

// ==========================================
// 1. TABC 20 STANDARDIZED ASSESSMENT ITEMS
// ==========================================
const TABC_ITEMS = [
  // SECTION 1: SOCIAL INTERACTION
  { id: '1', quest_slno: 1, section: '1', code: 'a', submoduleName: 'SOCIAL INTERACTION', title: 'Inability to establish and/or maintain eye contact' },
  { id: '2', quest_slno: 2, section: '1', code: 'b', submoduleName: 'SOCIAL INTERACTION', title: 'Child does not respond when called, sometimes appears to be deaf' },
  { id: '3', quest_slno: 3, section: '1', code: 'c', submoduleName: 'SOCIAL INTERACTION', title: 'Difficulty in mixing and playing with other children of same age' },
  { id: '4', quest_slno: 4, section: '1', code: 'd', submoduleName: 'SOCIAL INTERACTION', title: 'Lack of appropriate emotional response' },
  { id: '5', quest_slno: 5, section: '1', code: 'e', submoduleName: 'SOCIAL INTERACTION', title: 'Can do certain tasks well, but not the tasks involving social understanding' },

  // SECTION 2: COMMUNICATION
  { id: '6', quest_slno: 6, section: '2', code: 'a', submoduleName: 'COMMUNICATION', title: 'Difficulty in comprehension / Communication' },
  { id: '7', quest_slno: 7, section: '2', code: 'b', submoduleName: 'COMMUNICATION', title: 'May / May not indicate needs by gestures or leading adults by hand' },
  { id: '8', quest_slno: 8, section: '2', code: 'c', submoduleName: 'COMMUNICATION', title: 'Echolalia / using nonsensical words and muttering to self' },
  { id: '9', quest_slno: 9, section: '2', code: 'd', submoduleName: 'COMMUNICATION', title: 'Lack of pretend play' },

  // SECTION 3: BEHAVIORAL CHARACTERISTICS
  { id: '10', quest_slno: 10, section: '3', code: 'a', submoduleName: 'BEHAVIORAL CHARACTERISTICS', title: 'Like sameness in everyday routine' },
  { id: '11', quest_slno: 11, section: '3', code: 'b', submoduleName: 'BEHAVIORAL CHARACTERISTICS', title: 'Inappropriate attachment to objects' },
  { id: '12', quest_slno: 12, section: '3', code: 'c', submoduleName: 'BEHAVIORAL CHARACTERISTICS', title: 'Unusual body movements such as clapping hands, or rocking and jumping' },
  { id: '13', quest_slno: 13, section: '3', code: 'd', submoduleName: 'BEHAVIORAL CHARACTERISTICS', title: 'Extreme restlessness / hyperactivity / Over passivity or prefers to be alone all the time' },
  { id: '14', quest_slno: 14, section: '3', code: 'e', submoduleName: 'BEHAVIORAL CHARACTERISTICS', title: 'Not responsive to normal teaching methods' },

  // SECTION 4: SENSORY INTEGRATION
  { id: '15', quest_slno: 15, section: '4', code: 'a', submoduleName: 'SENSORY INTEGRATION', title: "Doesn't like to be hugged or touch / apparent insensitivity to pain" },
  { id: '16', quest_slno: 16, section: '4', code: 'b', submoduleName: 'SENSORY INTEGRATION', title: 'Intolerance / addiction to certain sounds, tastes, odors, visuals' },
  { id: '17', quest_slno: 17, section: '4', code: 'c', submoduleName: 'SENSORY INTEGRATION', title: 'No understanding or fear of real dangers / Excessive fear for heights / change in position' },
  { id: '18', quest_slno: 18, section: '4', code: 'd', submoduleName: 'SENSORY INTEGRATION', title: 'Enjoys spinning on rotating objects' },
  { id: '19', quest_slno: 19, section: '4', code: 'e', submoduleName: 'SENSORY INTEGRATION', title: 'Inappropriate laughing and giggling / crying spells with extreme distress for no apparent reason' },
  { id: '20', quest_slno: 20, section: '4', code: 'f', submoduleName: 'SENSORY INTEGRATION', title: 'Difficulty in fine motor skills / a tendency to fall, Clumsiness / resistance to new motor movement activities' }
];

// Clean Initial Demographics State
const INITIAL_DEMO_STATE = {
  name: '',
  mrdNo: '',
  dob: '',
  edd: '',
  date: new Date().toISOString().split('T')[0],
  gender: '',
  chronoAgeYrs: '',
  chronoAgeMo: '',
  informant: 'Mother',
  em_id: null,
  examinerName: '',
  signature: 'Signed',
  assignment_id: null,
  pt_no: ''
};

export default function TabcForm() {
  const { submittedTabcAssessments, saveTabcForm } = useCDC();

  // Sub-tabs: 0 = Create Assessment Form, 1 = Saved TABC Submissions Table
  const [activeSubTab, setActiveSubTab] = useState(0);

  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [demo, setDemo] = useState(INITIAL_DEMO_STATE);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Doctor / Physician Employee list for examiner dropdown (matching LEST)
  const { data: doctorEmpList = [] } = useDoctorEmployees();

  // Resolve selected employee ID from demo.em_id or match from examinerName for existing records
  const selectedEmId = useMemo(() => {
    if (demo.em_id) {
      const match = doctorEmpList.find(e => Number(e.em_id) === Number(demo.em_id));
      return match ? match.em_id : demo.em_id;
    }
    if (demo.examinerName) {
      const match = doctorEmpList.find(
        e => e.em_name?.trim().toLowerCase() === demo.examinerName?.trim().toLowerCase()
      );
      return match ? match.em_id : null;
    }
    return null;
  }, [demo.em_id, demo.examinerName, doctorEmpList]);

  // Assignment Date Filter for patient search (via reusable React Query hook)
  const [assignedPatientDateFilter, setAssignedPatientDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const { assignedPatients = [] } = useAssignedPatientsFormatted(assignedPatientDateFilter);

  // Fetch dynamic questions for TABC module from therapy_question_master
  const { data: dbQuestions = [] } = useQuestionsByModuleName('TABC');

  const tabcItems = useMemo(() => {
    if (dbQuestions && dbQuestions.length > 0) {
      return dbQuestions.map((q, idx) => ({
        id: String(q.quest_slno),
        quest_slno: q.quest_slno,
        quest_submodslno: q.quest_submodslno,
        section: q.quest_submod_name || 'GENERAL',
        submoduleName: q.quest_submod_name || 'GENERAL',
        title: q.quest_desc
      }));
    }
    return TABC_ITEMS;
  }, [dbQuestions]);

  // Submissions History & Search Filters
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [historyDateFilter, setHistoryDateFilter] = useState('');
  const { data: dbTabcAssessments = [], refetch: refetchTabcDb } = useTabcAssessmentsByDate(historyDateFilter, historyDateFilter);

  const allSubmissions = useMemo(() => {
    return (dbTabcAssessments && dbTabcAssessments.length > 0) ? dbTabcAssessments : (submittedTabcAssessments || []);
  }, [dbTabcAssessments, submittedTabcAssessments]);

  const filteredHistory = useMemo(() => {
    return (allSubmissions || []).filter(item => {
      const q = historySearchQuery.toLowerCase();
      const nameMatch = (item.name || item.pt_name || '').toLowerCase().includes(q);
      const mrdMatch = (item.mrdNo || item.pt_no || '').toLowerCase().includes(q);
      const dateMatch = !historyDateFilter || (item.date || item.assessment_date || '').includes(historyDateFilter);
      return (nameMatch || mrdMatch) && dateMatch;
    });
  }, [allSubmissions, historySearchQuery, historyDateFilter]);

  // Item responses: itemId => rating (1: Never, 2: Sometimes, 3: Often, 4: Always)
  const [responses, setResponses] = useState({});

  // Loaded Record ID for tracking form edits
  const [loadedRecordId, setLoadedRecordId] = useState(null);

  const handleSelectPatientFromSearch = (patientId, passedTarget = null) => {
    setSelectedPatientId(patientId);
    const target = passedTarget || (assignedPatients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId));
    if (target) {
      const demo = extractPatientDemographics(target);
      setDemo(prev => {
        const appropriate = getAppropriateAssessmentAge({
          dob: demo.dob,
          edd: demo.edd,
          ageYears: demo.ageYears,
          ageMonths: demo.ageMonths,
          assessmentDate: prev.date || new Date().toISOString().split('T')[0]
        });
        const calcMonths = appropriate.totalMonths || demo.totalAgeMonths || demo.ageMonths || '';
        const calcYears = appropriate.years || demo.ageYears || (calcMonths ? Math.round((calcMonths / 12) * 10) / 10 : '');

        let initialEmId = null;
        let initialExaminer = '';
        if (demo.doctorName) {
          initialExaminer = demo.doctorName;
          const match = doctorEmpList.find(e => e.em_name?.trim().toLowerCase() === demo.doctorName.trim().toLowerCase());
          if (match) initialEmId = match.em_id;
        } else if (prev.examinerName) {
          initialExaminer = prev.examinerName;
          initialEmId = prev.em_id || null;
        }

        return {
          ...prev,
          assignment_id: demo.assignmentId,
          pt_no: demo.mrdNo,
          name: demo.name,
          mrdNo: demo.mrdNo,
          dob: demo.dob,
          edd: demo.edd,
          gender: demo.gender,
          chronoAgeMo: calcMonths,
          chronoAgeYrs: calcYears,
          informant: demo.informant || prev.informant || '',
          examinerName: initialExaminer,
          em_id: initialEmId
        };
      });
      succesNofity(`Loaded TABC details for ${demo.name} (${demo.mrdNo})`);
    }
  };

  // Handler to load a saved/inserted assessment record into the form view
  const handleLoadRecordToForm = (rec) => {
    if (!rec) return;

    const respMap = {};
    if (rec.responses && typeof rec.responses === 'object' && Object.keys(rec.responses).length > 0) {
      Object.assign(respMap, rec.responses);
    } else if (Array.isArray(rec.questionDetails || rec.details)) {
      (rec.questionDetails || rec.details).forEach(dt => {
        const itemKey = dt.quest_slno || dt.id;
        if (itemKey) {
          respMap[itemKey] = dt.scores !== undefined ? dt.scores : (dt.response_val ? Number(dt.response_val) : 1);
        }
      });
    }

    const matchedDoc = doctorEmpList.find(
      e => e.em_name?.trim().toLowerCase() === (rec.examinerName || rec.assessed_by || '').trim().toLowerCase()
    );

    setResponses(respMap);
    setSelectedPatientId(rec.pt_no || rec.mrdNo || '');
    setDemo({
      name: rec.name || rec.pt_name || '',
      mrdNo: rec.mrdNo || rec.pt_no || '',
      pt_no: rec.pt_no || rec.mrdNo || '',
      assignment_id: rec.assignment_id || null,
      dob: rec.dob || '',
      edd: rec.edd ? new Date(rec.edd).toISOString().split('T')[0] : (rec.ptd_edd || ''),
      date: rec.date || rec.assessment_date || new Date().toISOString().split('T')[0],
      gender: rec.gender || '',
      chronoAgeYrs: rec.chronoAgeYrs || '',
      chronoAgeMo: rec.chronoAgeMo || '',
      informant: rec.informant || 'Mother',
      examinerName: rec.examinerName || rec.assessed_by || '',
      em_id: rec.em_id || matchedDoc?.em_id || null,
      signature: 'Signed'
    });

    setLoadedRecordId(rec.id || rec.tabc_id);
    setActiveSubTab(0);
    succesNofity(`Loaded TABC Record #${rec.id || rec.tabc_id} for ${rec.name || rec.mrdNo}`);
  };

  // Reset form
  const handleReset = () => {
    setResponses({});
    setSelectedPatientId('');
    setDemo(INITIAL_DEMO_STATE);
    setLoadedRecordId(null);
    succesNofity('TABC Record Sheet reset to defaults');
  };

  // Total Score Calculation (Sum of all ratings)
  const totalScore = useMemo(() => {
    return Object.values(responses).reduce((sum, val) => sum + (Number(val) || 0), 0);
  }, [responses]);

  // Severity Tier Classification
  const severityInfo = useMemo(() => {
    if (totalScore <= 35) {
      return {
        label: 'Non-Autistic',
        range: '20 – 35',
        color: '#10B981',
        desc: 'Score falls within normal neurotypical developmental behavior range.',
        chipColor: 'success'
      };
    } else if (totalScore <= 43) {
      return {
        label: 'Mildly-Moderately Autistic',
        range: '36 – 43',
        color: '#F59E0B',
        desc: 'Score indicates mild-to-moderate autism spectrum behavioral traits.',
        chipColor: 'warning'
      };
    } else {
      return {
        label: 'Severely Autistic',
        range: '44 and above',
        color: '#DC2626',
        desc: 'Score indicates significant autism spectrum behavioral symptoms.',
        chipColor: 'danger'
      };
    }
  }, [totalScore]);

  // Save TABC Assessment to DB via Backend API
  const handleSaveAssessment = async () => {
    if (isSubmitting) return;
    if (!demo.name || !demo.mrdNo) {
      warningNofity('Please select a child patient and verify MRD Number before submitting TABC form!');
      return;
    }

    if (!demo.examinerName && !demo.em_id) {
      warningNofity('Examiner / Physician Name is mandatory before submitting TABC form!');
      return;
    }

    const dateVal = validateDobAndEdd({
      dob: demo.dob,
      edd: demo.edd,
      ageYears: demo.chronoAgeYrs,
      ageMonths: demo.chronoAgeMo,
      assessmentDate: demo.date
    });
    if (!dateVal.isValid) {
      warningNofity(dateVal.error);
      return;
    }

    const questionDetailsArray = tabcItems
      .filter(it => responses[it.id] !== null && responses[it.id] !== undefined && responses[it.id] !== '')
      .map(it => ({
        quest_slno: Number(it.quest_slno || it.id) || null,
        quest_submodslno: it.quest_submodslno || null,
        scores: Number(responses[it.id]),
        response_val: String(responses[it.id]),
        val: Number(responses[it.id])
      }));

    if (questionDetailsArray.length === 0) {
      errorNofity('Please answer at least one behavioral item before submitting!');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        assignment_id: demo.assignment_id || null,
        pt_no: demo.pt_no || demo.mrdNo,
        mrdNo: demo.mrdNo || demo.pt_no,
        name: demo.name,
        total_score: totalScore,
        totalScore: totalScore,
        result: severityInfo.label,
        cutoff_result: severityInfo.label,
        assessed_by: demo.examinerName || '',
        examinerName: demo.examinerName || '',
        em_id: demo.em_id || null,
        assessment_date: demo.date || new Date().toISOString().split('T')[0],
        date: demo.date || new Date().toISOString().split('T')[0],
        created_by: EmpauthId(),
        edited_by: EmpauthId(),
        questionDetails: questionDetailsArray,
        responses: responses
      };

      if (saveTabcForm) {
        await saveTabcForm(payload);
      } else {
        await saveTabcAssessmentApi(payload);
        succesNofity(`TABC Assessment for ${demo.name} saved!`);
      }
      if (refetchTabcDb) refetchTabcDb();
      handleReset();
      setActiveSubTab(1); // Navigate to history table
    } catch (err) {
      console.error('Error saving TABC assessment:', err);
      errorNofity('Failed to save TABC assessment to database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // PDF Generation
  const handleDownloadPdf = async (customRecord = null) => {
    try {
      setIsGeneratingPdf(true);
      const targetDemo = customRecord ? {
        name: customRecord.name || customRecord.pt_name || '',
        mrdNo: customRecord.mrdNo || customRecord.pt_no || '',
        dob: customRecord.dob || '',
        date: customRecord.date || customRecord.assessment_date || new Date().toISOString().split('T')[0],
        gender: customRecord.gender || '',
        informant: customRecord.informant || 'Mother',
        examinerName: customRecord.examinerName || customRecord.assessed_by || demo.examinerName || ''
      } : demo;

      const targetResponses = customRecord ? (customRecord.responses || responses) : responses;
      const targetScore = customRecord ? (customRecord.totalScore || customRecord.total_score || totalScore) : totalScore;
      const targetSeverity = customRecord ? {
        label: customRecord.result || customRecord.cutoff_result || severityInfo.label,
        range: targetScore <= 35 ? '20 – 35' : (targetScore <= 43 ? '36 – 43' : '44 and above'),
        color: targetScore <= 35 ? '#10B981' : (targetScore <= 43 ? '#F59E0B' : '#DC2626'),
        chipColor: targetScore <= 35 ? 'success' : (targetScore <= 43 ? 'warning' : 'danger')
      } : severityInfo;

      await exportAndDownloadPdf(
        <TabcPdfDocument
          demo={targetDemo}
          responses={targetResponses}
          totalScore={targetScore}
          severityInfo={targetSeverity}
          items={tabcItems}
        />,
        `TABC_Report_${(targetDemo.name || 'Patient').replace(/\s+/g, '_')}_${(targetDemo.mrdNo || 'MRD').replace(/\//g, '-')}.pdf`,
        { successMessage: 'TABC PDF Report generated successfully!' }
      );
    } catch (err) {
      console.error('PDF Generation Error:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Group items dynamically by Submodule
  const dynamicSections = useMemo(() => {
    const map = {};
    tabcItems.forEach(it => {
      const secName = it.submoduleName || it.section || 'GENERAL';
      if (!map[secName]) map[secName] = [];
      map[secName].push(it);
    });
    return Object.keys(map).map((secName, i) => ({
      title: `${i + 1}. ${secName.toUpperCase()}`,
      secName,
      items: map[secName]
    }));
  }, [tabcItems]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pb: 6 }}>

      {/* 1. HEADER BRANDING CARD (Sticky) */}
      <Box
        sx={{
          position: 'sticky',
          top: { xs: -16, sm: -24, md: -32 },
          zIndex: 100,
          bgcolor: 'background.appBody',
          pt: { xs: 2, sm: 3, md: 4 },
          mt: { xs: -2, sm: -3, md: -4 },
          pb: 1
        }}
      >
        <Card
          variant="outlined"
          sx={{
            p: { xs: 1, sm: 1, md: 2, lg: 2, xl: 2.5 },
            borderRadius: 'xl',
            background: 'linear-gradient(135deg, #0369A1 0%, #0284C7 50%, #0F172A 100%)',
            color: '#ffffff',
            boxShadow: 'md'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 }, mb: 0.25 }}>
                <Avatar variant="solid" color="primary" sx={{ bgcolor: '#8B5CF6', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 } }}>
                  <Psychology sx={{ fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 } }} />
                </Avatar>
                <Typography level="h4" sx={{ color: '#ffffff', fontWeight: 800, letterSpacing: 0.2, fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' } }}>
                  Trivandrum Autism Behavioral Checklist (TABC)
                </Typography>
              </Box>
            </Box>

            {/* Sub-Tab Navigation Bar */}
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Tabs
                value={activeSubTab}
                onChange={(e, val) => setActiveSubTab(val)}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.1)',
                  borderRadius: 'lg',
                  p: 0.5,
                  '--Tab-color': '#94A3B8',
                  '--Tab-selectedColor': '#ffffff',
                  '--Tabs-gap': '4px'
                }}
              >
                <TabList disableUnderline sx={{ bgcolor: 'transparent' }}>
                  <Tab value={0} sx={{ borderRadius: 'md', fontWeight: 700 }}>
                    <Psychology sx={{ fontSize: 18, mr: 1 }} /> Create Assessment
                  </Tab>
                  <Tab value={1} sx={{ borderRadius: 'md', fontWeight: 700 }}>
                    <History sx={{ fontSize: 18, mr: 1 }} /> Saved Records ({allSubmissions.length})
                  </Tab>
                </TabList>
              </Tabs>

              <Button
                variant="soft"
                color="neutral"
                startDecorator={<RotateLeft />}
                onClick={handleReset}
                sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#ffffff', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
              >
                Reset
              </Button>

              <Button
                variant="solid"
                color="success"
                startDecorator={<Save />}
                loading={isSubmitting}
                disabled={isSubmitting}
                onClick={handleSaveAssessment}
                sx={{ fontWeight: 700, borderRadius: 'lg' }}
              >
                Save & Submit
              </Button>

              <Button
                variant="solid"
                color="primary"
                startDecorator={<Download />}
                loading={isGeneratingPdf}
                onClick={() => handleDownloadPdf()}
                sx={{ fontWeight: 700, borderRadius: 'lg' }}
              >
                PDF Report
              </Button>
            </Box>
          </Box>
        </Card>
      </Box>

      {/* ============================================================ */}
      {/* SUB-TAB 0: TABC FORM ASSESSMENT ENTRY */}
      {/* ============================================================ */}
      {activeSubTab === 0 && (
        <>
          {/* 2. DEMOGRAPHICS & PATIENT SEARCH */}
          <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm', bgcolor: 'background.surface' }}>
            <Typography level="title-md" startDecorator={<Person color="primary" />} sx={{ fontWeight: 700, mb: 2 }}>
              Patient Demographics & Assignment Selection
            </Typography>

            <Box sx={{ mb: 2.5 }}>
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
                  setDemo(INITIAL_DEMO_STATE);
                }}
              />
            </Box>

            <Grid container spacing={2}>
              <Grid xs={12} sm={6} md={3}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Child Name</FormLabel>
                  <Input
                    size="sm"
                    value={demo.name}
                    onChange={e => setDemo({ ...demo, name: e.target.value })}
                    placeholder="Enter Child Name"
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={3}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>MRD Number</FormLabel>
                  <Input
                    size="sm"
                    value={demo.mrdNo}
                    onChange={e => setDemo({ ...demo, mrdNo: e.target.value, pt_no: e.target.value })}
                    placeholder="Enter MRD Number"
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>DOB</FormLabel>
                  <Input
                    type="date"
                    size="sm"
                    value={demo.dob || ''}
                    readOnly
                    slotProps={{ input: { readOnly: true } }}
                    sx={{
                      borderRadius: 'md',
                      bgcolor: 'background.level1',
                      cursor: 'default',
                      '& input': { cursor: 'default' }
                    }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                    EDD {isPatientUnder2Years({ ageYears: demo.chronoAgeYrs, ageMonths: demo.chronoAgeMo, dob: demo.dob }) ? (
                      <Typography component="span" level="body-xs" color="primary" sx={{ fontWeight: 600 }}>(&lt; 2 yrs)</Typography>
                    ) : (
                      <Typography component="span" level="body-xs" color="neutral">(Optional)</Typography>
                    )}
                  </FormLabel>
                  <Input
                    type="date"
                    size="sm"
                    value={demo.edd || ''}
                    readOnly
                    slotProps={{ input: { readOnly: true } }}
                    sx={{
                      borderRadius: 'md',
                      bgcolor: 'background.level1',
                      cursor: 'default',
                      '& input': { cursor: 'default' }
                    }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Assessment Date</FormLabel>
                  <Input
                    type="date"
                    size="sm"
                    value={demo.date}
                    onChange={e => {
                      const newDate = e.target.value;
                      const appropriate = getAppropriateAssessmentAge({
                        dob: demo.dob,
                        edd: demo.edd,
                        ageYears: demo.chronoAgeYrs,
                        ageMonths: demo.chronoAgeMo,
                        assessmentDate: newDate
                      });
                      const calcMonths = appropriate.totalMonths || demo.chronoAgeMo;
                      const calcYears = appropriate.years || (calcMonths ? Math.round((calcMonths / 12) * 10) / 10 : 0);
                      setDemo({
                        ...demo,
                        date: newDate,
                        chronoAgeMo: calcMonths,
                        chronoAgeYrs: calcYears
                      });
                    }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Gender</FormLabel>
                  <Select
                    size="sm"
                    value={
                      !demo.gender ? '' :
                        (String(demo.gender).toUpperCase() === 'M' || String(demo.gender).toUpperCase() === 'MALE' || String(demo.gender) === '1') ? 'Male' :
                          (String(demo.gender).toUpperCase() === 'F' || String(demo.gender).toUpperCase() === 'FEMALE' || String(demo.gender) === '2') ? 'Female' : demo.gender
                    }
                    onChange={(e, val) => setDemo({ ...demo, gender: val })}
                  >
                    <Option value="Male">Male</Option>
                    <Option value="Female">Female</Option>
                  </Select>
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={4}>
                <DoctorEmployeeSelect
                  label="Examiner / Physician Name"
                  placeholder="Select Dr. / Examiner..."
                  value={selectedEmId}
                  onChange={(val, selectedEmp) => {
                    const docName = selectedEmp?.em_name || '';
                    setDemo(prev => ({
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

          {/* 3. LIVE SCORING ENGINE & SEVERITY CLASSIFICATION METER */}
          <Card
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 'xl',
              bgcolor: 'background.surface',
              borderLeft: `6px solid ${severityInfo.color}`,
              boxShadow: 'sm'
            }}
          >
            <Grid container spacing={3} alignItems="center">
              <Grid xs={12} md={4}>
                <Typography level="body-xs" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary' }}>
                  Total TABC Assessment Score
                </Typography>
                <Typography level="h1" sx={{ fontWeight: 900, color: severityInfo.color, my: 0.5 }}>
                  {totalScore} <Typography level="title-md" color="neutral">/ 80</Typography>
                </Typography>
                <Chip size="sm" variant="solid" color={severityInfo.chipColor} sx={{ fontWeight: 800 }}>
                  {severityInfo.label} ({severityInfo.range})
                </Chip>
              </Grid>

              <Grid xs={12} md={8}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography level="body-xs" sx={{ fontWeight: 700 }}>Scoring Cut-off Meter</Typography>
                    <Typography level="body-xs" sx={{ color: 'text.tertiary' }}>Minimum 20 — Maximum 80</Typography>
                  </Box>

                  <LinearProgress
                    determinate
                    value={((totalScore - 20) / 60) * 100}
                    sx={{
                      height: 10,
                      borderRadius: 'lg',
                      color: severityInfo.color,
                      bgcolor: 'rgba(0,0,0,0.08)'
                    }}
                  />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                    <Typography level="body-xs" sx={{ color: '#10B981', fontWeight: totalScore <= 35 ? 800 : 500 }}>
                      🟢 Non-Autistic (20–35)
                    </Typography>
                    <Typography level="body-xs" sx={{ color: '#F59E0B', fontWeight: totalScore >= 36 && totalScore <= 43 ? 800 : 500 }}>
                      🟡 Mild-Moderate (36–43)
                    </Typography>
                    <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: totalScore >= 44 ? 800 : 500 }}>
                      🔴 Severe (≥44)
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Card>

          {/* 4. TABC SECTIONS QUESTIONNAIRE */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {dynamicSections.map(sec => {
              return (
                <Card key={sec.secName} variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', bgcolor: 'background.surface', boxShadow: 'sm' }}>
                  <Box sx={{ mb: 2, pb: 1, borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                    <Typography level="title-md" sx={{ fontWeight: 800, color: 'primary.plainColor' }}>
                      {sec.title}
                    </Typography>
                  </Box>

                  <Table hoverRow borderAxis="bothBetween" sx={{ borderRadius: 'md', overflow: 'hidden' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F8FAFC' }}>
                        <th style={{ width: '5%', textAlign: 'center' }}>#</th>
                        <th style={{ width: '45%' }}>Behavioral Item Description</th>
                        <th style={{ width: '12%', textAlign: 'center' }}>Never (1)</th>
                        <th style={{ width: '12%', textAlign: 'center' }}>Sometimes (2)</th>
                        <th style={{ width: '12%', textAlign: 'center' }}>Often (3)</th>
                        <th style={{ width: '12%', textAlign: 'center' }}>Always (4)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sec.items.map((it, idx) => (
                        <tr key={it.id}>
                          <td style={{ textAlign: 'center', fontWeight: 700 }}>{idx + 1}</td>
                          <td style={{ fontWeight: 500, fontSize: '0.85rem' }}>{it.title}</td>
                          {[1, 2, 3, 4].map(val => (
                            <td key={val} style={{ textAlign: 'center' }}>
                              <IconButton
                                size="sm"
                                variant={responses[it.id] === val ? 'solid' : 'outlined'}
                                color={responses[it.id] === val ? (val === 1 ? 'success' : val === 2 ? 'warning' : 'danger') : 'neutral'}
                                onClick={() => setResponses({ ...responses, [it.id]: val })}
                                sx={{ width: 32, height: 32, borderRadius: '50%' }}
                              >
                                {responses[it.id] === val ? <Check sx={{ fontSize: 16 }} /> : val}
                              </IconButton>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card>
              );
            })}
          </Box>
        </>
      )}

      {/* ============================================================ */}
      {/* SUB-TAB 1: SAVED TABC SUBMISSIONS TABLE (HISTORY) */}
      {/* ============================================================ */}
      {activeSubTab === 1 && (
        <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface', boxShadow: 'sm' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
            <Typography level="title-lg" startDecorator={<History color="primary" />} sx={{ fontWeight: 800 }}>
              Saved TABC Submissions History ({filteredHistory.length})
            </Typography>

            {/* Filter controls */}
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Input
                size="sm"
                placeholder="Search by Patient Name or MRD..."
                startDecorator={<Search />}
                value={historySearchQuery}
                onChange={e => setHistorySearchQuery(e.target.value)}
                sx={{ width: 260 }}
              />
              <Input
                type="date"
                size="sm"
                value={historyDateFilter}
                onChange={e => setHistoryDateFilter(e.target.value)}
                startDecorator={<FilterList />}
                sx={{ width: 160 }}
              />
            </Box>
          </Box>

          {filteredHistory.length === 0 ? (
            <Alert variant="soft" color="neutral" sx={{ p: 4, justifyContent: 'center', textAlign: 'center' }}>
              <Box>
                <Typography level="title-sm" sx={{ fontWeight: 700, mb: 0.5 }}>
                  No TABC records found for the selected search filters.
                </Typography>
                <Typography level="body-xs">
                  Submissions saved from the form or fetched from MySQL database will appear here.
                </Typography>
              </Box>
            </Alert>
          ) : (
            <Table hoverRow borderAxis="bothBetween" sx={{ borderRadius: 'md', overflow: 'hidden' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC' }}>
                  <th style={{ width: '5%', textAlign: 'center' }}>#</th>
                  <th style={{ width: '12%' }}>Date</th>
                  <th style={{ width: '22%' }}>Patient Name</th>
                  <th style={{ width: '15%' }}>MRD Number</th>
                  <th style={{ width: '12%', textAlign: 'center' }}>Total Score</th>
                  <th style={{ width: '18%', textAlign: 'center' }}>Cutoff Outcome</th>
                  <th style={{ width: '16%', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((item, idx) => {
                  const score = item.totalScore !== undefined ? item.totalScore : (item.total_score || 0);
                  const resultText = item.result || item.cutoff_result || 'Normal';
                  const chipColor = score <= 35 ? 'success' : (score <= 43 ? 'warning' : 'danger');

                  return (
                    <tr key={item.id || item.tabc_id || idx}>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{idx + 1}</td>
                      <td>{item.date || item.assessment_date || ''}</td>
                      <td style={{ fontWeight: 700 }}>{item.name || item.pt_name || `Patient (${item.pt_no})`}</td>
                      <td style={{ fontFamily: 'monospace' }}>{item.mrdNo || item.pt_no || ''}</td>
                      <td style={{ textAlign: 'center', fontWeight: 800 }}>{score} / 80</td>
                      <td style={{ textAlign: 'center' }}>
                        <Chip size="sm" variant="solid" color={chipColor} sx={{ fontWeight: 800 }}>
                          {resultText}
                        </Chip>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <Button
                            size="sm"
                            variant="outlined"
                            color="primary"
                            onClick={() => handleLoadRecordToForm(item)}
                          >
                            Load / View
                          </Button>
                          <IconButton
                            size="sm"
                            variant="soft"
                            color="success"
                            onClick={() => handleDownloadPdf(item)}
                          >
                            <Download sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Box>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
      )}

    </Box>
  );
}
