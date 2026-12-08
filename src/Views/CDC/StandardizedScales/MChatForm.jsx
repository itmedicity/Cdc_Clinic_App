import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Button, Divider, Input, Grid, Card,
  Textarea, Table, Chip, Avatar, Tabs, TabList, Tab,
  FormControl, FormLabel, Alert
} from '@mui/joy';
import {
  RotateLeft, CheckCircle, ErrorOutline, PictureAsPdf, Save,
  Psychology, LocalHospital, BarChart, Warning, Check, Download, Search, Edit, History, ShowChart
} from '@mui/icons-material';
import MChatPdfDocument from './MChatPdfDocument';
import { useCDC } from '../CDCContext';
import { succesNofity, warningNofity, EmpauthId } from '../../Constant/Constant';
import SelectPatientRecord from '../components/SelectPatientRecord';
import DoctorEmployeeSelect from '../Masters/DoctorEmployeeSelect';
import {
  useQuestionsByModuleName,
  useAssignedPatientsFormatted,
  useMChatAssessmentsByDate,
  useDoctorEmployees
} from '../../../commonApi/commonApi';
import {
  extractPatientDemographics, isPatientUnder2Years,
  getAppropriateAssessmentAge, validateDobAndEdd
} from '../utils/patientUtils';
import { exportAndDownloadPdf } from '../utils/pdfExportUtils';



const INITIAL_DEMO_STATE = {
  name: '',
  mrdNo: '',
  dob: '',
  edd: '',
  date: new Date().toISOString().split('T')[0],
  age: '',
  gender: '',
  informant: '',
  em_id: null,
  examinerName: '',
  signature: '',
  clinicalNotes: '',
  assignment_id: null,
  pt_no: ''
};

// ==========================================
// 2. MAIN M-CHAT FORM COMPONENT
// ==========================================
export default function MChatForm() {
  const { submittedMChatAssessments, saveMChatForm } = useCDC();

  // Navigation tab: 0 = Create Assessment, 1 = Saved Submissions Table
  const [activeSubTab, setActiveSubTab] = useState(0);

  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');
  const [viewMode, setViewMode] = useState('CARDS'); // CARDS vs PAPER
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Assignment Date Filter for patient search (via reusable React Query hook)
  const [assignedPatientDateFilter, setAssignedPatientDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const { assignedPatients = [] } = useAssignedPatientsFormatted(assignedPatientDateFilter);

  // Fetch dynamic questions for M-CHAT-R module from therapy_question_master
  const { data: dbQuestions = [] } = useQuestionsByModuleName('M-CHAT');

  const mchatItems = useMemo(() => {
    if (dbQuestions && dbQuestions.length > 0) {
      return dbQuestions.map((q, idx) => {
        const isAtRiskYes = idx === 1 || idx === 4 || idx === 11 ||
          (q.quest_desc || '').toLowerCase().includes('deaf') ||
          (q.quest_desc || '').toLowerCase().includes('finger movements') ||
          (q.quest_desc || '').toLowerCase().includes('everyday noises');

        return {
          id: q.quest_slno || (idx + 1),
          quest_slno: q.quest_slno,
          quest_submodslno: q.quest_submodslno,
          category: q.quest_submod_name || 'General',
          submoduleName: q.quest_submod_name || 'General',
          question: q.quest_desc,
          example: q.quest_desc,
          atRiskValue: isAtRiskYes
        };
      });
    }
    return [];
  }, [dbQuestions]);

  // Demographics State
  const [demo, setDemo] = useState(INITIAL_DEMO_STATE);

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

  // Submissions History & Search Filters
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [historyDateFilter, setHistoryDateFilter] = useState('');
  const { data: dbMChatAssessments = [], refetch: refetchMChatDb } = useMChatAssessmentsByDate(historyDateFilter, historyDateFilter);

  const allSubmissions = useMemo(() => {
    return (dbMChatAssessments && dbMChatAssessments.length > 0) ? dbMChatAssessments : (submittedMChatAssessments || []);
  }, [dbMChatAssessments, submittedMChatAssessments]);

  const filteredHistory = useMemo(() => {
    return (allSubmissions || []).filter(item => {
      const q = historySearchQuery.toLowerCase();
      const nameMatch = (item.name || item.pt_name || '').toLowerCase().includes(q);
      const mrdMatch = (item.mrdNo || item.pt_no || '').toLowerCase().includes(q);
      const dateMatch = !historyDateFilter || (item.date || item.assessment_date || '').includes(historyDateFilter);
      return (nameMatch || mrdMatch) && dateMatch;
    });
  }, [allSubmissions, historySearchQuery, historyDateFilter]);

  // Responses State: { [itemId]: boolean | null }
  const [responses, setResponses] = useState({});

  const handleSelectPatientFromSearch = (patientId, passedTarget = null) => {
    setSelectedPatientId(patientId);
    const target = passedTarget || (assignedPatients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId));
    if (target) {
      const demo = extractPatientDemographics(target);
      const appropriate = getAppropriateAssessmentAge({
        dob: demo.dob,
        edd: demo.edd,
        ageYears: demo.ageYears,
        ageMonths: demo.ageMonths,
        assessmentDate: prevDemoDate => prevDemoDate || new Date().toISOString().split('T')[0]
      });

      setDemo(prev => {
        let initialExaminer = prev.examinerName;
        let initialEmId = prev.em_id;
        if (!initialExaminer && demo.doctorName) {
          initialExaminer = demo.doctorName;
          const matchDoc = doctorEmpList.find(
            e => e.em_name?.trim().toLowerCase() === demo.doctorName?.trim().toLowerCase()
          );
          if (matchDoc) initialEmId = matchDoc.em_id;
        }

        return {
          ...prev,
          assignment_id: demo.assignmentId,
          pt_no: demo.mrdNo,
          name: demo.name,
          mrdNo: demo.mrdNo,
          dob: demo.dob,
          edd: demo.edd,
          ageYears: appropriate.years !== undefined ? appropriate.years : demo.ageYears,
          ageMonths: appropriate.totalMonths || demo.totalAgeMonths || demo.ageMonths,
          gender: demo.gender,
          age: appropriate.ageDisplay || demo.ageDisplay,
          informant: demo.informant || prev.informant || '',
          examinerName: initialExaminer,
          em_id: initialEmId
        };
      });
      succesNofity(`Loaded M-CHAT-R details for ${demo.name} (${demo.mrdNo})`);
    }
  };

  const handleResponseChange = (id, val) => {
    setResponses(prev => ({ ...prev, [id]: val }));
  };

  const handleQuickFillPass = () => {
    const filled = {};
    mchatItems.forEach(item => { filled[item.id] = !item.atRiskValue; });
    setResponses(filled);
  };

  const handleQuickFillRisk = () => {
    const filled = {};
    mchatItems.forEach(item => { filled[item.id] = item.atRiskValue; });
    setResponses(filled);
  };

  const [loadedRecordId, setLoadedRecordId] = useState(null);

  const handleReset = () => {
    const resetObj = {};
    mchatItems.forEach(item => { resetObj[item.id] = null; });
    setResponses(resetObj);
    setSelectedPatientId('');
    setDemo(INITIAL_DEMO_STATE);
    setLoadedRecordId(null);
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
        const valStr = dt.val || dt.response_val;
        if (valStr === 'YES' || valStr === 'Yes') {
          respMap[itemKey] = true;
        } else if (valStr === 'NO' || valStr === 'No') {
          respMap[itemKey] = false;
        } else if (dt.scores === 1 || dt.scores === 0) {
          respMap[itemKey] = dt.scores === 1;
        }
      });
    }

    const ptName = rec.name || rec.pt_name || rec.ptc_ptname || '';
    const mrd = rec.mrdNo || rec.pt_no || '';
    const matchedDoc = doctorEmpList.find(
      e => e.em_name?.trim().toLowerCase() === (rec.examinerName || rec.assessed_by || '').trim().toLowerCase()
    );

    setDemo({
      name: ptName,
      mrdNo: mrd,
      pt_no: mrd,
      dob: rec.dob || (rec.ptd_dob ? new Date(rec.ptd_dob).toISOString().split('T')[0] : ''),
      edd: rec.edd ? new Date(rec.edd).toISOString().split('T')[0] : (rec.ptd_edd || ''),
      date: rec.date || rec.assessment_date || new Date().toISOString().split('T')[0],
      age: rec.age || '',
      ageYears: rec.ageYears,
      ageMonths: rec.ageMonths,
      gender: rec.gender || rec.ptc_sex || '',
      informant: rec.informant || '',
      examinerName: rec.examinerName || rec.assessed_by || '',
      em_id: rec.em_id || matchedDoc?.em_id || null,
      signature: rec.signature || rec.examiner_signature || '',
      clinicalNotes: rec.clinicalNotes || rec.remarks || rec.followup_action || '',
      assignment_id: rec.assignment_id || null
    });

    setResponses(respMap);
    setLoadedRecordId(rec.mchat_id || rec.id || 'RECORD');
    setActiveSubTab(0);
    succesNofity(`Loaded saved M-CHAT assessment form for ${ptName || mrd || 'Patient'}`);
  };

  // Scoring Calculation
  const scoring = useMemo(() => {
    let totalRiskCount = 0;
    let answeredCount = 0;
    const atRiskItemsList = [];

    mchatItems.forEach(item => {
      const val = responses[item.id];
      if (val !== null && val !== undefined) {
        answeredCount++;
        if (val === item.atRiskValue) {
          totalRiskCount++;
          atRiskItemsList.push(item);
        }
      }
    });

    let riskLevel = 'LOW RISK';
    let riskColor = 'success';
    let actionRecommendation = 'No further evaluation is required unless surveillance indicates risk for ASD.';

    if (totalRiskCount >= 8) {
      riskLevel = 'HIGH RISK';
      riskColor = 'danger';
      actionRecommendation = 'Bypass Follow-Up and refer immediately for diagnostic evaluation and eligibility assessment for early intervention.';
    } else if (totalRiskCount >= 3) {
      riskLevel = 'MODERATE RISK';
      riskColor = 'warning';
      actionRecommendation = 'Administer the M-CHAT-R/F Follow-Up items for additional information on specific failed items.';
    }

    const totalCount = mchatItems.length || 20;

    return {
      totalRiskCount,
      answeredCount,
      atRiskItemsList,
      riskLevel,
      riskColor,
      actionRecommendation,
      completenessPct: Math.round((answeredCount / totalCount) * 100)
    };
  }, [responses, mchatItems]);

  // Dynamic Submodule Category Tabs List
  const submoduleCategories = useMemo(() => {
    const cats = mchatItems.map(item => item.submoduleName || item.category || 'General').filter(Boolean);
    const uniqueCats = Array.from(new Set(cats));
    return ['ALL', ...uniqueCats];
  }, [mchatItems]);

  // Filtered Questions by Selected Submodule Tab
  const filteredQuestions = useMemo(() => {
    if (activeTab === 'ALL') return mchatItems;
    return mchatItems.filter(q =>
      (q.category || '').toLowerCase().includes(activeTab.toLowerCase()) ||
      (q.submoduleName || '').toLowerCase().includes(activeTab.toLowerCase())
    );
  }, [mchatItems, activeTab]);

  // PDF Export Action
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      await exportAndDownloadPdf(
        <MChatPdfDocument
          demo={demo}
          responses={responses}
          scoring={scoring}
          items={mchatItems}
        />,
        `MCHAT_R_${(demo.name || 'Patient').replace(/\s+/g, '_')}_${demo.mrdNo || 'MRD'}.pdf`
      );
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleSubmitSave = async () => {
    if (isSubmitting) return;
    if (!demo.name || !demo.mrdNo) {
      warningNofity("Please select a child patient and verify MRD Number before saving.");
      return;
    }

    const questionDetails = mchatItems.map(item => {
      const val = responses[item.id];
      return {
        id: item.id,
        quest_slno: item.quest_slno || item.id,
        quest_submodslno: item.quest_submodslno || null,
        val: val === true ? 'YES' : (val === false ? 'NO' : ''),
        response_val: val === true ? 'YES' : (val === false ? 'NO' : ''),
        isAtRisk: val === item.atRiskValue,
        scores: val === item.atRiskValue ? 1 : 0
      };
    });

    if (!demo.name || !demo.mrdNo) {
      warningNofity("Please select a child patient and verify MRD Number before saving M-CHAT form.");
      return;
    }

    const dateVal = validateDobAndEdd({
      dob: demo.dob,
      edd: demo.edd,
      ageYears: demo.ageYears,
      ageMonths: demo.ageMonths,
      assessmentDate: demo.date
    });
    if (!dateVal.isValid) {
      warningNofity(dateVal.error);
      return;
    }

    if (!demo.examinerName && !demo.em_id) {
      warningNofity("Examiner / Physician Name is mandatory before saving M-CHAT-R form.");
      return;
    }

    const payload = {
      ...demo,
      assignment_id: demo.assignment_id,
      pt_no: demo.pt_no || demo.mrdNo,
      mrdNo: demo.mrdNo,
      assessment_date: demo.date || new Date().toISOString().split('T')[0],
      responses,
      questionDetails,
      totalFailedScore: scoring.totalRiskCount,
      riskLevel: scoring.riskLevel,
      actionRecommendation: scoring.actionRecommendation,
      clinicalNotes: demo.clinicalNotes,
      em_id: demo.em_id,
      examinerName: demo.examinerName,
      signature: demo.signature,
      created_by: EmpauthId(),
      edited_by: EmpauthId()
    };

    try {
      setIsSubmitting(true);
      await saveMChatForm(payload);
      if (refetchMChatDb) refetchMChatDb();
      handleReset();
    } catch (err) {
      console.error("Error saving M-CHAT assessment:", err);
    } finally {
      setIsSubmitting(false);
    }
  };



  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pb: 6 }}>

      {/* TOP LEVEL NAVIGATION TABS & TOOLBAR */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Tabs
          value={activeSubTab}
          onChange={(e, val) => setActiveSubTab(val)}
          sx={{ borderRadius: 'lg', p: 0.5, bgcolor: 'background.level1' }}
        >
          <TabList variant="soft" color="primary">
            <Tab value={0} startDecorator={<Edit />}>
              Create M-CHAT Assessment
            </Tab>
            <Tab value={1} startDecorator={<History />}>
              Saved Submissions Table ({allSubmissions?.length || 0})
            </Tab>
          </TabList>
        </Tabs>

        {activeSubTab === 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Button
              variant={viewMode === 'CARDS' ? 'solid' : 'outlined'}
              color="primary"
              size="sm"
              onClick={() => setViewMode('CARDS')}
              startDecorator={<BarChart />}
            >
              Interactive Cards
            </Button>
            <Button
              variant={viewMode === 'PAPER' ? 'solid' : 'outlined'}
              color="primary"
              size="sm"
              onClick={() => setViewMode('PAPER')}
              startDecorator={<PictureAsPdf />}
            >
              Official Table View
            </Button>
          </Box>
        )}
      </Box>

      <Divider />

      {activeSubTab === 0 ? (
        /* ==================== CREATE / VIEW ASSESSMENT FORM ==================== */
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

          {loadedRecordId && (
            <Alert
              color="primary"
              variant="soft"
              sx={{ borderRadius: 'xl', p: 2, alignItems: 'center' }}
              endDecorator={
                <Button
                  size="sm"
                  variant="outlined"
                  color="primary"
                  onClick={handleReset}
                  startDecorator={<RotateLeft />}
                >
                  Clear & Create New Form
                </Button>
              }
            >
              <Box>
                <Typography level="title-sm" sx={{ fontWeight: 800 }}>
                  📋 Viewing Stored M-CHAT Assessment Form (Record #{loadedRecordId})
                </Typography>
                <Typography level="body-xs">
                  Loaded responses and clinical evaluation for <b>{demo.name || demo.mrdNo}</b>. You can review, update, or re-save the form.
                </Typography>
              </Box>
            </Alert>
          )}

          {/* 1. DEMOGRAPHICS & PATIENT SELECTION WITH DATE FILTER */}
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'sm' }}>
            <Typography level="title-md" startDecorator={<LocalHospital color="primary" />} sx={{ fontWeight: 800, mb: 2 }}>
              Child Intake & Demographic Details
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
                <Typography level="body-xs" sx={{ fontWeight: 700 }}>Child Full Name</Typography>
                <Input
                  placeholder="Enter child's name"
                  value={demo.name}
                  onChange={e => setDemo({ ...demo, name: e.target.value })}
                  sx={{ borderRadius: 'md' }}
                />
              </Grid>
              <Grid xs={12} sm={6} md={3}>
                <Typography level="body-xs" sx={{ fontWeight: 700 }}>MRD Number</Typography>
                <Input
                  placeholder="Enter MRD number"
                  value={demo.mrdNo}
                  onChange={e => setDemo({ ...demo, mrdNo: e.target.value })}
                  sx={{ borderRadius: 'md' }}
                />
              </Grid>
              <Grid xs={12} sm={6} md={2}>
                <Typography level="body-xs" sx={{ fontWeight: 700 }}>Date of Birth</Typography>
                <Input
                  type="date"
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
              </Grid>
              <Grid xs={12} sm={6} md={2}>
                <Typography level="body-xs" sx={{ fontWeight: 700 }}>
                  EDD {isPatientUnder2Years({ ageYears: demo.ageYears, ageMonths: demo.ageMonths, dob: demo.dob }) ? (
                    <Typography component="span" level="body-xs" color="primary" sx={{ fontWeight: 600 }}>(&lt; 2 yrs)</Typography>
                  ) : (
                    <Typography component="span" level="body-xs" color="neutral">(Optional)</Typography>
                  )}
                </Typography>
                <Input
                  type="date"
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
              </Grid>
              <Grid xs={12} sm={6} md={2}>
                <Typography level="body-xs" sx={{ fontWeight: 700 }}>Assessment Date</Typography>
                <Input
                  type="date"
                  value={demo.date}
                  onChange={e => {
                    const newDate = e.target.value;
                    const appropriate = getAppropriateAssessmentAge({
                      dob: demo.dob,
                      edd: demo.edd,
                      ageYears: demo.ageYears,
                      ageMonths: demo.ageMonths,
                      assessmentDate: newDate
                    });
                    setDemo({
                      ...demo,
                      date: newDate,
                      ageYears: appropriate.years !== undefined ? appropriate.years : demo.ageYears,
                      ageMonths: appropriate.totalMonths || demo.ageMonths,
                      age: appropriate.ageDisplay || demo.age
                    });
                  }}
                  sx={{ borderRadius: 'md' }}
                />
              </Grid>
              <Grid xs={12} sm={6} md={2}>
                <Typography level="body-xs" sx={{ fontWeight: 700 }}>Informant</Typography>
                <Input
                  placeholder="Mother / Father"
                  value={demo.informant}
                  onChange={e => setDemo({ ...demo, informant: e.target.value })}
                  sx={{ borderRadius: 'md' }}
                />
              </Grid>
            </Grid>
          </Card>

          {/* 2. CLINICAL SCORE DASHBOARD BANNER */}
          <Card
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 'xl',
              boxShadow: 'sm',
              bgcolor: 'background.surface',
              border: '1px solid',
              borderColor: scoring.riskLevel === 'HIGH RISK' ? 'danger.outlinedBorder' : scoring.riskLevel === 'MODERATE RISK' ? 'warning.outlinedBorder' : 'success.outlinedBorder',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
              <Avatar variant="soft" color={scoring.riskColor} sx={{ width: 54, height: 54 }}>
                {scoring.riskLevel === 'HIGH RISK' ? <ErrorOutline sx={{ fontSize: 36 }} /> : <CheckCircle sx={{ fontSize: 36 }} />}
              </Avatar>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                  <Typography level="body-xs" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'text.tertiary' }}>
                    Screening Classification Result
                  </Typography>
                  <Chip size="sm" color={scoring.riskColor} variant="solid" sx={{ fontWeight: 800 }}>
                    {scoring.riskLevel}
                  </Chip>
                </Box>
                <Typography level="h3" sx={{ fontWeight: 900, letterSpacing: '0.5px', color: 'text.primary' }}>
                  {scoring.totalRiskCount} / {mchatItems.length || 20} At-Risk Items Identified
                </Typography>
                <Typography level="body-sm" color="neutral" sx={{ mt: 0.5, maxWidth: 650 }}>
                  {scoring.actionRecommendation}
                </Typography>
              </Box>
            </Box>

            {/* Quick Action Buttons */}
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Button size="sm" variant="soft" color="success" onClick={handleQuickFillPass} startDecorator={<Check />}>
                Fill All Pass
              </Button>
              <Button size="sm" variant="soft" color="warning" onClick={handleQuickFillRisk} startDecorator={<Warning />}>
                Simulate Risk
              </Button>
              <Button size="sm" variant="outlined" color="neutral" onClick={handleReset} startDecorator={<RotateLeft />}>
                Reset
              </Button>
            </Box>
          </Card>

          {/* 3. CATEGORY TABS & FILTER TOOLBAR */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', py: 0.5 }}>
              {submoduleCategories.map(tab => (
                <Button
                  key={tab}
                  size="sm"
                  variant={activeTab.toLowerCase() === tab.toLowerCase() ? 'solid' : 'soft'}
                  color={activeTab.toLowerCase() === tab.toLowerCase() ? 'primary' : 'neutral'}
                  onClick={() => setActiveTab(tab)}
                  sx={{ borderRadius: 'xl', px: 2, fontWeight: 700 }}
                >
                  {tab}
                </Button>
              ))}
            </Box>

            <Typography level="body-xs" color="neutral" sx={{ fontWeight: 600 }}>
              Answered: <b>{scoring.answeredCount} / {mchatItems.length || 20}</b> Questions ({scoring.completenessPct}%)
            </Typography>
          </Box>

          {/* 4. MAIN QUESTIONNAIRE (CARDS VIEW vs PAPER VIEW) */}
          {viewMode === 'CARDS' ? (
            /* CARD GRID VIEW */
            <Grid container spacing={2.5}>
              {filteredQuestions.map((item, idx) => {
                const val = responses[item.id];
                const isAtRisk = val !== null && val === item.atRiskValue;
                const isAnswered = val !== null && val !== undefined;

                return (
                  <Grid key={item.id || idx} xs={12} md={6}>
                    <Card
                      variant="outlined"
                      sx={{
                        p: 2.5,
                        borderRadius: 'xl',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        transition: 'all 0.2s',
                        boxShadow: isAtRisk ? 'sm' : 'xs',
                        bgcolor: isAtRisk ? 'rgba(239, 68, 68, 0.04)' : 'background.surface',
                        borderColor: isAtRisk ? 'danger.outlinedBorder' : isAnswered ? 'primary.outlinedBorder' : 'divider'
                      }}
                    >
                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                          <Chip
                            size="sm"
                            variant={isAtRisk ? 'solid' : 'soft'}
                            color={isAtRisk ? 'warning' : 'primary'}
                            sx={{ fontWeight: 800 }}
                          >
                            Item #{idx + 1} — {item.category}
                          </Chip>

                          {isAtRisk && (
                            <Chip size="sm" color="warning" variant="solid" startDecorator={<Warning />}>
                              AT RISK SCORE
                            </Chip>
                          )}
                        </Box>

                        <Typography level="title-sm" sx={{ fontWeight: 800, mb: 1, color: 'text.primary', lineHeight: 1.4 }}>
                          {item.question}
                        </Typography>

                        {item.example && item.example !== item.question && (
                          <Typography level="body-xs" color="neutral" sx={{ fontStyle: 'italic', mb: 2 }}>
                            e.g., {item.example}
                          </Typography>
                        )}
                      </Box>

                      {/* YES / NO TOGGLE BUTTONS */}
                      <Box sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
                        <Button
                          fullWidth
                          size="sm"
                          variant={val === true ? 'solid' : 'outlined'}
                          color={val === true ? (item.atRiskValue === true ? 'danger' : 'success') : 'neutral'}
                          onClick={() => handleResponseChange(item.id, true)}
                          sx={{ borderRadius: 'lg', fontWeight: 800 }}
                        >
                          YES
                        </Button>
                        <Button
                          fullWidth
                          size="sm"
                          variant={val === false ? 'solid' : 'outlined'}
                          color={val === false ? (item.atRiskValue === false ? 'danger' : 'success') : 'neutral'}
                          onClick={() => handleResponseChange(item.id, false)}
                          sx={{ borderRadius: 'lg', fontWeight: 800 }}
                        >
                          NO
                        </Button>
                      </Box>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          ) : (
            /* OFFICIAL PAPER TABLE VIEW */
            <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'sm' }}>
              <Table hoverRow sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 'md', overflow: 'hidden' }}>
                <thead>
                  <tr>
                    <th style={{ width: '8%', textAlign: 'center' }}>#</th>
                    <th style={{ width: '45%' }}>Screening Item / Question</th>
                    <th style={{ width: '25%' }}>Clinical Category</th>
                    <th style={{ width: '11%', textAlign: 'center' }}>YES</th>
                    <th style={{ width: '11%', textAlign: 'center' }}>NO</th>
                  </tr>
                </thead>
                <tbody>
                  {mchatItems.map((item, idx) => {
                    const val = responses[item.id];
                    const isAtRisk = val !== null && val === item.atRiskValue;

                    return (
                      <tr key={item.id || idx} style={{ backgroundColor: isAtRisk ? 'rgba(239, 68, 68, 0.08)' : undefined }}>
                        <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{idx + 1}</td>
                        <td>
                          <Typography level="body-sm" sx={{ fontWeight: 700 }}>{item.question}</Typography>
                          {item.example && item.example !== item.question && (
                            <Typography level="body-xs" color="neutral" fontStyle="italic">{item.example}</Typography>
                          )}
                        </td>
                        <td>
                          <Chip size="sm" variant="soft" color="primary">{item.category}</Chip>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <Button
                            size="sm"
                            variant={val === true ? 'solid' : 'plain'}
                            color={val === true ? (item.atRiskValue === true ? 'danger' : 'success') : 'neutral'}
                            onClick={() => handleResponseChange(item.id, true)}
                          >
                            YES
                          </Button>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <Button
                            size="sm"
                            variant={val === false ? 'solid' : 'plain'}
                            color={val === false ? (item.atRiskValue === false ? 'danger' : 'success') : 'neutral'}
                            onClick={() => handleResponseChange(item.id, false)}
                          >
                            NO
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card>
          )}

          {/* 5. CLINICAL REMARKS & SIGNATURE */}
          <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
            <Typography level="title-md" startDecorator={<Psychology color="primary" />} sx={{ fontWeight: 800, mb: 2 }}>
              Doctor Impression & Sign-off
            </Typography>

            <Grid container spacing={2.5}>
              <Grid xs={12}>
                <Typography level="body-xs" sx={{ fontWeight: 700, mb: 0.5 }}>Clinical Remarks & Observations</Typography>
                <Textarea
                  minRows={3}
                  placeholder="Enter developmental observations, behavioral red flags, or follow-up plan notes..."
                  value={demo.clinicalNotes}
                  onChange={e => setDemo({ ...demo, clinicalNotes: e.target.value })}
                  sx={{ borderRadius: 'md' }}
                />
              </Grid>
              <Grid xs={12} sm={6}>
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
                  size="md"
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* BOTTOM ACTION BUTTONS */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
              <Button variant="outlined" color="neutral" onClick={handleReset} startDecorator={<RotateLeft />}>
                Reset Questionnaire
              </Button>
              <Button
                variant="outlined"
                color="primary"
                loading={isGeneratingPdf}
                onClick={handleDownloadPdf}
                startDecorator={<Download />}
              >
                Download PDF Report
              </Button>
              <Button
                variant="solid"
                color="primary"
                loading={isSubmitting}
                disabled={isSubmitting}
                onClick={handleSubmitSave}
                startDecorator={<Save />}
              >
                Save Assessment Submission
              </Button>
            </Box>
          </Card>

        </Box>
      ) : (
        /* ==================== SUBMISSIONS HISTORY VIEW ==================== */
        <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Typography level="title-lg" startDecorator={<History color="primary" />} sx={{ fontWeight: 800 }}>
              Saved M-CHAT-R Screening Records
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
                <th>At-Risk Count</th>
                <th>Risk Level</th>
                <th>Examiner</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '30px' }}>
                    <Typography level="body-sm" color="neutral">No saved M-CHAT screening records found.</Typography>
                  </td>
                </tr>
              ) : (
                filteredHistory.map(rec => (
                  <tr key={rec.id}>
                    <td>{rec.date}</td>
                    <td style={{ fontWeight: 700 }}>{rec.name}</td>
                    <td><Chip size="sm" variant="soft">{rec.mrdNo}</Chip></td>
                    <td>{rec.totalFailedScore || 0} / 20</td>
                    <td>
                      <Chip
                        size="sm"
                        color={rec.riskLevel?.includes('HIGH') ? 'danger' : rec.riskLevel?.includes('MODERATE') ? 'warning' : 'success'}
                      >
                        {rec.riskLevel || 'LOW RISK'}
                      </Chip>
                    </td>
                    <td>{rec.examinerName || '-'}</td>
                    <td>
                      <Button
                        size="sm"
                        variant="solid"
                        color="primary"
                        startDecorator={<ShowChart />}
                        onClick={() => handleLoadRecordToForm(rec)}
                      >
                        View Assessment
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card>
      )}

    </Box>
  );
}
