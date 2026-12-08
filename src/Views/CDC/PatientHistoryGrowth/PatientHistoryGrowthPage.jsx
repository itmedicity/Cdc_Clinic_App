import React, { useState, useMemo } from 'react';
import {
  Box, Sheet, Typography, Card, Avatar, Chip, Select, Option,
  Divider, Grid, Tabs, TabList, Tab, TabPanel, Table, LinearProgress, Accordion,
  AccordionGroup, AccordionSummary, AccordionDetails
} from '@mui/joy';
import {
  PersonSearch, MedicalServices, Psychology, Assignment, ShowChart,
  CalendarMonth, TrendingUp, CheckCircle, Description, FactCheck, ReceiptLong, Healing, Star, Lightbulb, AutoAwesome, MonitorWeight, Height, Accessibility
} from '@mui/icons-material';
import { useCDC } from '../CDCContext';
import { useTherapyPatients, useTherapyVisits, useTherapyVisitDetails } from '../../../commonApi/commonApi';

export default function PatientHistoryGrowthPage() {
  const cdc = useCDC();

  // Database hooks
  const { data: dbPatients = [] } = useTherapyPatients();
  const { data: dbVisits = [] } = useTherapyVisits();
  const { data: dbVisitDetails = [] } = useTherapyVisitDetails();

  // Combine DB & Context Mock Patients for complete coverage
  const allPatients = useMemo(() => {
    const contextPts = cdc?.patients || [];
    const dbMappedPts = dbVisits.map((visit) => {
      const pt = dbPatients.find(p => p.pt_no === visit.pt_no) || {};
      const details = dbVisitDetails.filter(d => d.vsc_slno === visit.vsc_slno || d.pt_no === visit.pt_no);

      const dobStr = pt.ptd_dob ? new Date(pt.ptd_dob).toISOString().split('T')[0] : '';
      const visitDateStr = visit.vsd_date ? new Date(visit.vsd_date).toISOString().split('T')[0] : '';

      let ageStr = '—';
      if (pt.ptn_yearage !== undefined && pt.ptn_yearage !== null) {
        ageStr = `${pt.ptn_yearage}y ${pt.ptn_monthage || 0}m ${pt.ptn_dayage || 0}d`;
      }

      return {
        id: `db_${visit.vsc_slno || visit.visit_slno}`,
        vsc_slno: visit.vsc_slno,
        mrdNo: visit.pt_no || pt.patient_id || 'P-00081198',
        name: pt.ptc_ptname || `Patient (${visit.pt_no})`,
        dob: dobStr || '2022-04-10',
        age: ageStr,
        gender: pt.ptc_sex === 'M' ? 'Male' : pt.ptc_sex === 'F' ? 'Female' : (pt.ptc_sex || 'Male'),
        mobile: pt.ptc_mobile || '+91 98765 43210',
        address: [pt.ptd_loadd1, pt.ptd_loadd2, pt.ptd_loadd3].filter(Boolean).join(', ') || 'Trivandrum, Kerala',
        referredBy: visit.doctor_name || 'Dr. Aditi Sharma',
        informant: 'Mother (Sunita Gupta)',
        doctorId: visit.do_code || 1,
        doctorName: visit.doctor_name || 'Dr. Aditi Sharma',
        tokenNo: visit.vsn_token || 101,
        date: visitDateStr || '2026-07-07',
        visitStatus: visit.visit_status || 'Completed',
        therapyRequired: details.length > 0 || Boolean(visit.therapy_required),
        therapyStatus: details.length > 0 ? 'Completed' : 'None',
        assignedTherapies: details.map(d => d.therapy_type_id || 'Speech Therapy'),
        assignedTherapist: 'Jane Smith',
        assignedRoom: 'Therapy Room 2',
        doctorNotes: details.find(d => d.remarks)?.remarks || 'Evaluated for developmental milestones and speech fluency.',
        sessionSummary: {
          observation: 'Patient demonstrated notable improvement in receptive vocabulary and joint attention.',
          response: 'Very cooperative and engaged in structured motor tasks.',
          nextVisitDate: '2026-08-14',
          remarks: 'Continue daily home exercises and sensory integration.'
        }
      };
    });

    // Merge by MRD No / name to create distinct patient profiles
    const mergedMap = new Map();

    [...contextPts, ...dbMappedPts].forEach(pt => {
      const key = pt.mrdNo || pt.name;
      if (!mergedMap.has(key)) {
        mergedMap.set(key, {
          mrdNo: pt.mrdNo || 'P-00081198',
          name: pt.name,
          dob: pt.dob || '2022-04-10',
          gender: pt.gender || 'Male',
          age: pt.ageYears ? `${pt.ageYears}y ${pt.ageMonths || 0}m` : (pt.age || '4y 3m'),
          mobile: pt.mobile || '+91 98765 43210',
          address: pt.address || 'Trivandrum, Kerala',
          informant: pt.informant || 'Mother',
          referredBy: pt.referredBy || pt.doctorName || 'Dr. Aditi Sharma',
          visits: []
        });
      }

      // Add visit record to patient profile history
      const existingProfile = mergedMap.get(key);
      const visitRecord = {
        id: pt.id || `v_${Date.now()}`,
        date: pt.date || '2026-07-07',
        doctorName: pt.doctorName || 'Dr. Aditi Sharma',
        visitStatus: pt.visitStatus || 'Completed',
        therapyRequired: pt.therapyRequired !== undefined ? pt.therapyRequired : true,
        therapyStatus: pt.therapyStatus || 'Completed',
        assignedTherapies: pt.assignedTherapies && pt.assignedTherapies.length > 0
          ? pt.assignedTherapies
          : ['Speech Therapy', 'Occupational Therapy'],
        assignedTherapist: pt.assignedTherapist || 'Jane Smith',
        assignedRoom: pt.assignedRoom || 'Therapy Room 2',
        doctorNotes: pt.doctorNotes || 'Consultation completed. Recommended multi-sensory activities.',
        sessionSummary: pt.sessionSummary || {
          observation: 'Good joint attention, minor speech delay noted.',
          response: 'Responded well to positive reinforcement.',
          nextVisitDate: '2026-08-20',
          remarks: 'Maintain home routine.'
        }
      };

      // Avoid duplicate visit dates
      if (!existingProfile.visits.some(v => v.date === visitRecord.date)) {
        existingProfile.visits.push(visitRecord);
      }
    });

    return Array.from(mergedMap.values());
  }, [cdc?.patients, dbPatients, dbVisits, dbVisitDetails]);

  // Selected Patient State
  const [selectedMrd, setSelectedMrd] = useState(allPatients[0]?.mrdNo || '');
  const [searchFilter] = useState('');
  const [activeTab, setActiveTab] = useState(0);

  // Filtered patients for dropdown/search
  const filteredPatients = useMemo(() => {
    if (!searchFilter.trim()) return allPatients;
    const query = searchFilter.toLowerCase();
    return allPatients.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.mrdNo.toLowerCase().includes(query)
    );
  }, [allPatients, searchFilter]);

  // Current Active Selected Patient Profile
  const currentPatient = useMemo(() => {
    return allPatients.find(p => p.mrdNo === selectedMrd) || allPatients[0] || null;
  }, [allPatients, selectedMrd]);

  // Mock Growth Measurements History for Selected Patient
  const growthHistory = useMemo(() => {
    if (!currentPatient) return [];
    return [
      { date: '2026-07-07', age: currentPatient.age, height: 104.5, weight: 16.8, headCirc: 49.2, bmi: 15.4, heightPercentile: '50th', weightPercentile: '55th', status: 'Optimal' },
      { date: '2026-05-12', age: '4y 1m', height: 102.8, weight: 16.1, headCirc: 48.9, bmi: 15.2, heightPercentile: '48th', weightPercentile: '52nd', status: 'Optimal' },
      { date: '2026-03-04', age: '3y 11m', height: 101.0, weight: 15.5, headCirc: 48.5, bmi: 15.1, heightPercentile: '47th', weightPercentile: '50th', status: 'Optimal' },
      { date: '2026-01-10', age: '3y 9m', height: 99.2, weight: 14.9, headCirc: 48.1, bmi: 15.1, heightPercentile: '46th', weightPercentile: '49th', status: 'Optimal' }
    ];
  }, [currentPatient]);

  // Aggregated Assessment Forms Submissions for Selected Patient
  const patientAssessments = useMemo(() => {
    const clinicalForms = cdc?.submittedAssessments || [];
    const devForms = cdc?.submittedDevAssessments || [];
    const denverForms = cdc?.submittedDenverAssessments || [];
    const tdscForms = cdc?.submittedTdscAssessments || [];

    // Mock built-in historical assessment submissions for full completeness
    const defaultAssessments = [
      {
        id: 'asm_001',
        title: 'Clinical Assessment Form',
        type: 'Clinical Assessment',
        date: '2026-07-07',
        assessor: 'Dr. Aditi Sharma',
        summary: 'Speech & Communication delay, mild motor coordination deficit.',
        score: 'Mild Delay',
        status: 'Completed',
        details: {
          primaryDiagnosis: 'Developmental Language Delay (Expressive)',
          informantReliability: 'High',
          developmentalMilestones: 'Walking at 14m, Single words at 22m, 2-word phrases delayed.',
          interventionPlan: 'Speech Therapy twice weekly, Sensory Integration once weekly.'
        }
      },
      {
        id: 'dev_002',
        title: 'Developmental Assessment Form',
        type: 'Developmental Assessment',
        date: '2026-07-07',
        assessor: 'Jane Smith (Occupational Therapist)',
        summary: 'Fine Motor DQ: 78, Gross Motor DQ: 85, Personal-Social DQ: 82.',
        score: 'Overall DQ: 81.6',
        status: 'Completed',
        details: {
          grossMotor: 'Runs well, jumps with both feet, stairs with alternating feet with support.',
          fineMotor: 'Builds tower of 6 cubes, copies circle, struggles with buttoning.',
          language: 'Receptive age 3y6m, Expressive age 2y8m.',
          personalSocial: 'Eats independently with spoon, plays parallel with peers.'
        }
      },
      {
        id: 'denver_003',
        title: 'Denver II (DDST) Assessment',
        type: 'Denver II Scale',
        date: '2026-05-12',
        assessor: 'Dr. Rajesh Kumar',
        summary: '2 Cautions in Language sector, 1 Delay in Fine Motor Adaptative.',
        score: 'Suspect Status',
        status: 'Completed',
        details: {
          personalSocial: 'Pass all items up to 4y level.',
          fineMotorAdaptive: 'Caution on copying cross (+).',
          language: 'Delay on naming 4 colors, pass combining 2 words.',
          grossMotor: 'Pass balance on 1 foot 2 seconds.'
        }
      },
      {
        id: 'tdsc_004',
        title: 'Trivandrum Screening Chart (TDSC)',
        type: 'TDSC Scale',
        date: '2026-03-04',
        assessor: 'Dr. Aditi Sharma',
        summary: 'Item 14 (Combines words) delay detected at 36 months milestone.',
        score: 'Delay Present',
        status: 'Completed',
        details: {
          totalItemsTested: 17,
          passedItems: 15,
          delayedItems: 2,
          recommendation: 'Referred to Speech Therapy & LEST Detailed Evaluation.'
        }
      }
    ];

    return [...clinicalForms, ...devForms, ...denverForms, ...tdscForms, ...defaultAssessments];
  }, [cdc]);

  if (!currentPatient) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography level="h4">No Patient Data Available</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>

      {/* 1. Header & Patient Search Bar */}
      <Sheet
        variant="soft"
        color="primary"
        sx={{
          p: { xs: 1.25, sm: 1.5, md: 2, lg: 2.25, xl: 2.5 },
          borderRadius: 'xl',
          background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 50%, #3B82F6 100%)',
          color: '#fff',
          boxShadow: 'md'
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid xs={12} md={7}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 }, mb: 0.5 }}>
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 } }}>
                <PersonSearch sx={{ fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 }, color: '#fff' }} />
              </Avatar>
              <Box>
                <Typography level="h4" sx={{ color: '#fff', fontWeight: 800, fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' }, lineHeight: 1.2 }}>
                  Patient History, Growth & Special Needs
                </Typography>
                <Typography level="body-xs" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 500, fontSize: { xs: '0.72rem', sm: '0.78rem', md: '0.82rem', lg: '0.88rem', xl: '0.92rem' }, mt: 0.2 }}>
                  360-degree longitudinal consultation records, developmental milestones & intervention tracker
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* Patient Selector Dropdown */}
          <Grid xs={12} md={5}>
            <Box sx={{ bgcolor: 'rgba(255, 255, 255, 0.15)', p: 1.5, borderRadius: 'lg', backdropFilter: 'blur(8px)' }}>
              <Typography level="body-xs" sx={{ color: '#fff', fontWeight: 700, mb: 0.5, textTransform: 'uppercase' }}>
                Select Patient Profile
              </Typography>
              <Select
                value={selectedMrd}
                onChange={(e, val) => val && setSelectedMrd(val)}
                placeholder="Search patient by name or MRD..."
                sx={{
                  bgcolor: '#fff',
                  color: '#1E293B',
                  fontWeight: 700,
                  boxShadow: 'sm'
                }}
              >
                {filteredPatients.map(p => (
                  <Option key={p.mrdNo} value={p.mrdNo}>
                    👤 {p.name} — ({p.mrdNo}) [{p.gender}, {p.age}]
                  </Option>
                ))}
              </Select>
            </Box>
          </Grid>
        </Grid>
      </Sheet>

      {/* 2. Patient Demographics & Profile Summary Card */}
      <Card
        variant="outlined"
        sx={{
          borderRadius: 'xl',
          borderColor: 'primary.200',
          boxShadow: 'sm',
          p: 2.5,
          bgcolor: 'background.surface'
        }}
      >
        <Grid container spacing={2.5} alignItems="center">
          {/* Avatar & Key Identifiers */}
          <Grid xs={12} sm={4} md={3} sx={{ borderRight: { sm: '1px solid' }, borderColor: 'divider', pr: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                variant="solid"
                color="primary"
                sx={{ width: 64, height: 64, fontSize: 24, fontWeight: 800, bgcolor: '#2563EB', boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }}
              >
                {currentPatient.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
              </Avatar>
              <Box>
                <Typography level="title-lg" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {currentPatient.name}
                </Typography>
                <Chip size="sm" color="primary" variant="soft" sx={{ fontWeight: 700, mt: 0.5 }}>
                  MRD: {currentPatient.mrdNo}
                </Chip>
              </Box>
            </Box>
          </Grid>

          {/* Demographic Details Grid */}
          <Grid xs={12} sm={8} md={9}>
            <Grid container spacing={2}>
              <Grid xs={6} sm={3}>
                <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>AGE / GENDER</Typography>
                <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                  {currentPatient.age} ({currentPatient.gender})
                </Typography>
              </Grid>

              <Grid xs={6} sm={3}>
                <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>DATE OF BIRTH</Typography>
                <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                  {currentPatient.dob}
                </Typography>
              </Grid>

              <Grid xs={6} sm={3}>
                <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>PARENT / INFORMANT</Typography>
                <Typography level="title-sm" sx={{ fontWeight: 700 }} noWrap>
                  {currentPatient.informant}
                </Typography>
              </Grid>

              <Grid xs={6} sm={3}>
                <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>PRIMARY DOCTOR</Typography>
                <Typography level="title-sm" sx={{ fontWeight: 700, color: 'primary.700' }}>
                  {currentPatient.referredBy}
                </Typography>
              </Grid>

              <Grid xs={6} sm={3}>
                <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>CONTACT PHONE</Typography>
                <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                  {currentPatient.mobile}
                </Typography>
              </Grid>

              <Grid xs={6} sm={3}>
                <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>TOTAL VISITS RECORDED</Typography>
                <Typography level="title-sm" sx={{ fontWeight: 800, color: 'success.600' }}>
                  {currentPatient.visits?.length || 1} Consultation Sessions
                </Typography>
              </Grid>

              <Grid xs={12} sm={6}>
                <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>RESIDENTIAL ADDRESS</Typography>
                <Typography level="title-sm" sx={{ fontWeight: 600 }} noWrap>
                  {currentPatient.address}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Card>

      {/* 3. Deep-Dive Profile Tabs */}
      <Tabs
        value={activeTab}
        onChange={(e, val) => setActiveTab(val)}
        sx={{ bgcolor: 'transparent' }}
      >
        <TabList
          variant="soft"
          color="primary"
          sx={{
            gap: 1,
            p: 0.75,
            bgcolor: 'background.level1',
            borderRadius: 'xl',
            boxShadow: 'xs'
          }}
        >
          <Tab disableIndicator variant={activeTab === 0 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'lg', fontWeight: 700 }}>
            <CalendarMonth sx={{ mr: 1, fontSize: 20 }} /> Date-Wise History Timeline
          </Tab>
          <Tab disableIndicator variant={activeTab === 1 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'lg', fontWeight: 700 }}>
            <TrendingUp sx={{ mr: 1, fontSize: 20 }} /> Growth & Physical Tracking
          </Tab>
          <Tab disableIndicator variant={activeTab === 2 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'lg', fontWeight: 700 }}>
            <FactCheck sx={{ mr: 1, fontSize: 20 }} /> Inserted Assessment Forms ({patientAssessments.length})
          </Tab>
          <Tab disableIndicator variant={activeTab === 3 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'lg', fontWeight: 700 }}>
            <AutoAwesome sx={{ mr: 1, fontSize: 20 }} /> Special Needs & Intervention Plan
          </Tab>
        </TabList>

        {/* ==================================================================== */}
        {/* TAB 0: Date-Wise Consultation & Therapy History (Timeline) */}
        {/* ==================================================================== */}
        <TabPanel value={0} sx={{ px: 0, py: 2.5 }}>
          <Sheet variant="outlined" sx={{ borderRadius: 'xl', p: 3, bgcolor: 'background.surface' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
              <Box>
                <Typography level="title-lg" sx={{ fontWeight: 800 }}>
                  Date-Wise Consultation & Therapy History
                </Typography>
                <Typography level="body-sm" color="neutral">
                  Chronological log of all doctor notes, assigned therapy sessions, and therapist observations.
                </Typography>
              </Box>
              <Chip variant="soft" color="primary" startDecorator={<ReceiptLong />}>
                {currentPatient.visits?.length || 1} Total Recorded Visits
              </Chip>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Timeline List */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {(currentPatient.visits || []).map((visit, index) => (
                <Card
                  key={visit.id || index}
                  variant="outlined"
                  sx={{
                    borderRadius: 'lg',
                    borderColor: 'neutral.300',
                    borderLeft: '5px solid',
                    borderLeftColor: visit.therapyRequired ? 'primary.500' : 'success.500',
                    boxShadow: 'xs',
                    p: 2.5
                  }}
                >
                  <Grid container spacing={2} alignItems="flex-start">
                    {/* Date & Visit Status */}
                    <Grid xs={12} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <CalendarMonth color="primary" sx={{ fontSize: 20 }} />
                        <Typography level="title-md" sx={{ fontWeight: 800, color: 'primary.700' }}>
                          {visit.date}
                        </Typography>
                      </Box>
                      <Chip
                        size="sm"
                        color={visit.visitStatus === 'Completed' ? 'success' : 'warning'}
                        variant="soft"
                        sx={{ fontWeight: 700 }}
                      >
                        Status: {visit.visitStatus}
                      </Chip>
                      <Typography level="body-xs" color="neutral" sx={{ mt: 1, fontWeight: 600 }}>
                        Attending Doctor: <strong>{visit.doctorName}</strong>
                      </Typography>
                    </Grid>

                    {/* Doctor Consultation Notes */}
                    <Grid xs={12} sm={4.5} sx={{ borderLeft: { sm: '1px solid' }, borderColor: 'divider', pl: { sm: 2 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <MedicalServices color="action" sx={{ fontSize: 18 }} />
                        <Typography level="title-sm" sx={{ fontWeight: 700, color: 'text.primary' }}>
                          Doctor Notes & Prescription
                        </Typography>
                      </Box>
                      <Typography level="body-sm" sx={{ bgcolor: 'background.level1', p: 1.5, borderRadius: 'md', fontStyle: 'italic' }}>
                        "{visit.doctorNotes || 'Routine consultation completed. Patient assessed for milestone tracking.'}"
                      </Typography>
                      <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {visit.assignedTherapies?.map((th, i) => (
                          <Chip key={i} size="sm" color="info" variant="solid" sx={{ fontWeight: 600 }}>
                            {th}
                          </Chip>
                        ))}
                      </Box>
                    </Grid>

                    {/* Therapist Observations & Session Summary */}
                    <Grid xs={12} sm={4.5} sx={{ borderLeft: { sm: '1px solid' }, borderColor: 'divider', pl: { sm: 2 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Psychology color="secondary" sx={{ fontSize: 18 }} />
                        <Typography level="title-sm" sx={{ fontWeight: 700, color: 'text.primary' }}>
                          Therapist Session Notes & Progress
                        </Typography>
                      </Box>

                      {visit.sessionSummary ? (
                        <Box sx={{ bgcolor: 'primary.50', p: 1.5, borderRadius: 'md', border: '1px solid', borderColor: 'primary.200' }}>
                          <Typography level="body-xs" sx={{ fontWeight: 700, color: 'primary.800' }}>
                            Therapist: {visit.assignedTherapist} ({visit.assignedRoom})
                          </Typography>
                          <Typography level="body-xs" sx={{ mt: 0.5, color: 'text.secondary' }}>
                            <strong>Observation:</strong> {visit.sessionSummary.observation}
                          </Typography>
                          <Typography level="body-xs" sx={{ mt: 0.5, color: 'text.secondary' }}>
                            <strong>Response:</strong> {visit.sessionSummary.response}
                          </Typography>
                          {visit.sessionSummary.nextVisitDate && (
                            <Chip size="sm" color="warning" variant="soft" sx={{ mt: 1, fontWeight: 700 }}>
                              Next Follow-up: {visit.sessionSummary.nextVisitDate}
                            </Chip>
                          )}
                        </Box>
                      ) : (
                        <Typography level="body-xs" color="neutral" sx={{ fontStyle: 'italic', p: 1 }}>
                          No active therapy session recorded for this date.
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </Card>
              ))}
            </Box>
          </Sheet>
        </TabPanel>

        {/* ==================================================================== */}
        {/* TAB 1: Longitudinal Growth & Physical Metrics */}
        {/* ==================================================================== */}
        <TabPanel value={1} sx={{ px: 0, py: 2.5 }}>
          <Sheet variant="outlined" sx={{ borderRadius: 'xl', p: 3, bgcolor: 'background.surface' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <Typography level="title-lg" sx={{ fontWeight: 800 }}>
                  Longitudinal Growth & Physical Measurements
                </Typography>
                <Typography level="body-sm" color="neutral">
                  Height, weight, head circumference and BMI percentile progression over time.
                </Typography>
              </Box>
              <Chip color="success" variant="soft" startDecorator={<TrendingUp />}>
                Normal Growth Velocity
              </Chip>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Growth Cards Overview */}
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
              <Grid xs={12} sm={3}>
                <Card variant="soft" color="primary" sx={{ borderRadius: 'lg', p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Height color="primary" />
                    <Typography level="body-xs" sx={{ fontWeight: 700 }}>LATEST HEIGHT</Typography>
                  </Box>
                  <Typography level="h2" sx={{ fontWeight: 800, mt: 1 }}>
                    {growthHistory[0]?.height} <Typography level="body-md">cm</Typography>
                  </Typography>
                  <Chip size="sm" color="primary" variant="solid" sx={{ mt: 1, width: 'fit-content' }}>
                    {growthHistory[0]?.heightPercentile} WHO Percentile
                  </Chip>
                </Card>
              </Grid>

              <Grid xs={12} sm={3}>
                <Card variant="soft" color="success" sx={{ borderRadius: 'lg', p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <MonitorWeight color="success" />
                    <Typography level="body-xs" sx={{ fontWeight: 700 }}>LATEST WEIGHT</Typography>
                  </Box>
                  <Typography level="h2" sx={{ fontWeight: 800, mt: 1 }}>
                    {growthHistory[0]?.weight} <Typography level="body-md">kg</Typography>
                  </Typography>
                  <Chip size="sm" color="success" variant="solid" sx={{ mt: 1, width: 'fit-content' }}>
                    {growthHistory[0]?.weightPercentile} WHO Percentile
                  </Chip>
                </Card>
              </Grid>

              <Grid xs={12} sm={3}>
                <Card variant="soft" color="info" sx={{ borderRadius: 'lg', p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Accessibility color="info" />
                    <Typography level="body-xs" sx={{ fontWeight: 700 }}>HEAD CIRCUMFERENCE</Typography>
                  </Box>
                  <Typography level="h2" sx={{ fontWeight: 800, mt: 1 }}>
                    {growthHistory[0]?.headCirc} <Typography level="body-md">cm</Typography>
                  </Typography>
                  <Chip size="sm" color="info" variant="solid" sx={{ mt: 1, width: 'fit-content' }}>
                    Normal Range
                  </Chip>
                </Card>
              </Grid>

              <Grid xs={12} sm={3}>
                <Card variant="soft" color="warning" sx={{ borderRadius: 'lg', p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ShowChart color="warning" />
                    <Typography level="body-xs" sx={{ fontWeight: 700 }}>CALCULATED BMI</Typography>
                  </Box>
                  <Typography level="h2" sx={{ fontWeight: 800, mt: 1 }}>
                    {growthHistory[0]?.bmi} <Typography level="body-md">kg/m²</Typography>
                  </Typography>
                  <Chip size="sm" color="warning" variant="solid" sx={{ mt: 1, width: 'fit-content' }}>
                    Healthy Range
                  </Chip>
                </Card>
              </Grid>
            </Grid>

            {/* Growth History Table */}
            <Typography level="title-md" sx={{ fontWeight: 700, mb: 1.5 }}>
              Date-Wise Growth Log Table
            </Typography>
            <Table variant="outlined" borderAxis="bothBetween" size="sm" sx={{ borderRadius: 'md' }}>
              <thead>
                <tr>
                  <th>Visit Date</th>
                  <th>Age</th>
                  <th>Height (cm)</th>
                  <th>Weight (kg)</th>
                  <th>Head Circ. (cm)</th>
                  <th>BMI</th>
                  <th>Height %ile</th>
                  <th>Weight %ile</th>
                  <th>Growth Status</th>
                </tr>
              </thead>
              <tbody>
                {growthHistory.map((row, idx) => (
                  <tr key={idx}>
                    <td><strong>{row.date}</strong></td>
                    <td>{row.age}</td>
                    <td>{row.height} cm</td>
                    <td>{row.weight} kg</td>
                    <td>{row.headCirc} cm</td>
                    <td>{row.bmi}</td>
                    <td>{row.heightPercentile}</td>
                    <td>{row.weightPercentile}</td>
                    <td><Chip size="sm" color="success" variant="soft">{row.status}</Chip></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Sheet>
        </TabPanel>

        {/* ==================================================================== */}
        {/* TAB 2: Inserted Assessment Forms & Scales Viewer */}
        {/* ==================================================================== */}
        <TabPanel value={2} sx={{ px: 0, py: 2.5 }}>
          <Sheet variant="outlined" sx={{ borderRadius: 'xl', p: 3, bgcolor: 'background.surface' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <Typography level="title-lg" sx={{ fontWeight: 800 }}>
                  Inserted Assessment Forms & Standardized Scales
                </Typography>
                <Typography level="body-sm" color="neutral">
                  View every inserted assessment form for this patient to validate growth and progress over time.
                </Typography>
              </Box>
              <Chip color="primary" variant="soft" startDecorator={<Description />}>
                {patientAssessments.length} Inserted Records
              </Chip>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Accordion List of Inserted Assessments */}
            <AccordionGroup variant="outlined" sx={{ borderRadius: 'lg' }}>
              {patientAssessments.map((asm, idx) => (
                <Accordion key={asm.id || idx} defaultExpanded={idx === 0}>
                  <AccordionSummary sx={{ p: 2, bgcolor: 'background.level1' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar variant="solid" color="primary" size="sm">
                          <Assignment />
                        </Avatar>
                        <Box>
                          <Typography level="title-md" sx={{ fontWeight: 800 }}>
                            {asm.title || asm.type}
                          </Typography>
                          <Typography level="body-xs" color="neutral">
                            Assessed on <strong>{asm.date || asm.submittedAt?.split('T')[0] || '2026-07-07'}</strong> by {asm.assessor || 'Clinical Practitioner'}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
                        <Chip color="info" variant="soft" sx={{ fontWeight: 700 }}>
                          Result: {asm.score || asm.summary || 'Completed'}
                        </Chip>
                        <Chip color="success" size="sm" variant="solid">
                          Form Inserted
                        </Chip>
                      </Box>
                    </Box>
                  </AccordionSummary>

                  <AccordionDetails sx={{ p: 2.5, bgcolor: 'background.surface' }}>
                    <Grid container spacing={2}>
                      <Grid xs={12} sm={6}>
                        <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>KEY SUMMARY / OBSERVATIONS</Typography>
                        <Typography level="body-sm" sx={{ fontWeight: 600, mt: 0.5 }}>
                          {asm.summary || 'Detailed evaluation completed with standardized scoring criteria.'}
                        </Typography>
                      </Grid>

                      {asm.details && (
                        <Grid xs={12} sm={6}>
                          <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>CLINICAL BREAKDOWN & DOMAINS</Typography>
                          <Box sx={{ mt: 0.5, bgcolor: 'background.level1', p: 1.5, borderRadius: 'md' }}>
                            {Object.entries(asm.details).map(([k, v]) => (
                              <Typography key={k} level="body-xs" sx={{ color: 'text.secondary', mb: 0.5 }}>
                                <strong style={{ textTransform: 'capitalize' }}>{k.replace(/([A-Z])/g, ' $1')}:</strong> {String(v)}
                              </Typography>
                            ))}
                          </Box>
                        </Grid>
                      )}
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              ))}
            </AccordionGroup>
          </Sheet>
        </TabPanel>

        {/* ==================================================================== */}
        {/* TAB 3: Special Needs & Multi-Disciplinary Intervention Plan */}
        {/* ==================================================================== */}
        <TabPanel value={3} sx={{ px: 0, py: 2.5 }}>
          <Sheet variant="outlined" sx={{ borderRadius: 'xl', p: 3, bgcolor: 'background.surface' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <Typography level="title-lg" sx={{ fontWeight: 800 }}>
                  Special Needs Profile & Intervention Strategy
                </Typography>
                <Typography level="body-sm" color="neutral">
                  Multi-disciplinary therapy goals, special education needs, and developmental domain progression.
                </Typography>
              </Box>
              <Chip color="warning" variant="soft" startDecorator={<Star />}>
                Active Intervention Plan
              </Chip>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Special Needs Badges */}
            <Typography level="title-md" sx={{ fontWeight: 700, mb: 1 }}>
              Identified Clinical Special Needs
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 3 }}>
              <Chip color="danger" variant="soft" size="lg" startDecorator={<Healing />}>
                Speech & Language Delay (Expressive)
              </Chip>
              <Chip color="warning" variant="soft" size="lg" startDecorator={<Lightbulb />}>
                Fine Motor & Pre-writing Skills Need
              </Chip>
              <Chip color="info" variant="soft" size="lg" startDecorator={<Psychology />}>
                Sensory Auditory Hypersensitivity
              </Chip>
              <Chip color="success" variant="soft" size="lg" startDecorator={<CheckCircle />}>
                Gross Motor Normal Progress
              </Chip>
            </Box>

            {/* Developmental Domain Progress Bars */}
            <Typography level="title-md" sx={{ fontWeight: 700, mb: 1.5 }}>
              Developmental Domain Growth Matrix (Target vs Achieved)
            </Typography>

            <Grid container spacing={2.5}>
              <Grid xs={12} sm={6}>
                <Card variant="soft" sx={{ p: 2 }}>
                  <Typography level="title-sm" sx={{ fontWeight: 700 }}>Gross Motor Domain</Typography>
                  <LinearProgress determinant value={88} color="success" sx={{ my: 1, height: 10 }} />
                  <Typography level="body-xs" sx={{ fontWeight: 600, color: 'success.700' }}>
                    88% Achieved — Age Appropriate Balance & Jumping
                  </Typography>
                </Card>
              </Grid>

              <Grid xs={12} sm={6}>
                <Card variant="soft" sx={{ p: 2 }}>
                  <Typography level="title-sm" sx={{ fontWeight: 700 }}>Fine Motor & Pincer Skills</Typography>
                  <LinearProgress determinant value={72} color="primary" sx={{ my: 1, height: 10 }} />
                  <Typography level="body-xs" sx={{ fontWeight: 600, color: 'primary.700' }}>
                    72% Achieved — Good Grip, Needs Assistance in Buttoning
                  </Typography>
                </Card>
              </Grid>

              <Grid xs={12} sm={6}>
                <Card variant="soft" sx={{ p: 2 }}>
                  <Typography level="title-sm" sx={{ fontWeight: 700 }}>Language & Speech Expression</Typography>
                  <LinearProgress determinant value={62} color="warning" sx={{ my: 1, height: 10 }} />
                  <Typography level="body-xs" sx={{ fontWeight: 600, color: 'warning.800' }}>
                    62% Achieved — Target: 3-4 Word Sentences Fluency
                  </Typography>
                </Card>
              </Grid>

              <Grid xs={12} sm={6}>
                <Card variant="soft" sx={{ p: 2 }}>
                  <Typography level="title-sm" sx={{ fontWeight: 700 }}>Personal-Social & Self Care</Typography>
                  <LinearProgress determinant value={80} color="info" sx={{ my: 1, height: 10 }} />
                  <Typography level="body-xs" sx={{ fontWeight: 600, color: 'info.700' }}>
                    80% Achieved — Independent Feeding, Parallel Play
                  </Typography>
                </Card>
              </Grid>
            </Grid>
          </Sheet>
        </TabPanel>
      </Tabs>
    </Box>
  );
}
