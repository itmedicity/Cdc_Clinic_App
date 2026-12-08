import React, { useState } from 'react';
import {
  Box, Card, Typography, Grid, Badge, Sheet, Button, Divider, Input, Chip,
  CircularProgress, Table, Modal, ModalDialog, ModalClose
} from '@mui/joy';
import {
  Info, Print, LocalHospital, CalendarMonth, Search, Visibility, RotateLeft, Close, Edit
} from '@mui/icons-material';
import { useClinicalAssessmentsByDate } from '../../../../commonApi/commonApi';

export default function FormSubmissionsHistory({
  submittedAssessments = [],
  setSelectedHistoryForm,
  setIsPreviewOpen,
  setForm,
  setSelectedPatientId,
  setActiveSubTab
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [modalRecord, setModalRecord] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch inserted clinical forms by selected date directly from backend 5-table SQL JOIN
  const { data: dateAssessments = [], isLoading, isError, refetch } = useClinicalAssessmentsByDate(selectedDate, selectedDate);

  // Combine fetched date assessments with local submittedAssessments if any
  const combinedAssessments = dateAssessments.length > 0 ? dateAssessments : (submittedAssessments || []);

  // Filter combined assessments by search term (patient name or MRD)
  const filteredAssessments = combinedAssessments.filter(asm => {
    if (!searchTerm || !searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase().trim();
    const name = String(asm.ptc_ptname || asm.patientName || asm.name || '').toLowerCase();
    const mrd = String(asm.patient_mrd_no || asm.pt_no || asm.mrdNo || '').toLowerCase();
    return name.includes(term) || mrd.includes(term);
  });

  const safeParseJSON = (value, fallback = {}) => {
    if (!value) return fallback;
    let res = value;
    if (typeof res === 'string') {
      try { res = JSON.parse(res); } catch (e) { return fallback; }
    }
    if (typeof res === 'string') {
      try { res = JSON.parse(res); } catch (e) { }
    }
    return (res && typeof res === 'object' && !Array.isArray(res)) ? res : fallback;
  };

  const mapRecordToForm = (item = {}) => {
    if (!item) return null;
    try {
      let milestones = {
        grossMotor: item.gross_motor_age || 'Normal',
        fineMotor: item.fine_motor_age || 'Normal',
        language: item.language_expressive_age || 'Normal',
        personalSocial: item.personal_social_age || 'Normal'
      };
      if (item.developmental_milestones_json) {
        const parsedM = safeParseJSON(item.developmental_milestones_json, null);
        if (parsedM) milestones = { ...milestones, ...parsedM };
      }

      let assessments = {};
      let followUpText = '';
      if (item.assessments_json) {
        assessments = safeParseJSON(item.assessments_json, {});
        if (assessments && typeof assessments === 'object' && assessments.follow_up_text) {
          followUpText = assessments.follow_up_text;
        }
      }

      const ptName = item.ptc_ptname || item.patientName || item.name || (item.pt_no ? `Patient (${item.pt_no})` : 'Unknown Patient');
      const mrd = item.patient_mrd_no || item.pt_no || item.mrdNo || '';
      const dobStr = item.ptd_dob ? new Date(item.ptd_dob).toISOString().split('T')[0] : (item.dob || '');
      const eddStr = item.edd ? new Date(item.edd).toISOString().split('T')[0] : (item.ptd_edd || '');
      const sex = item.ptc_sex || item.gender || '';
      const yrAge = item.ptn_yearage !== undefined && item.ptn_yearage !== null ? String(item.ptn_yearage) : String(item.ageYears || '');
      const moAge = item.ptn_monthage !== undefined && item.ptn_monthage !== null ? String(item.ptn_monthage) : String(item.ageMonths || '');
      const patientId = item.patient_id || item.patientSlNo || item.pat_details_slno || item.pt_no || null;

      return {
        assessment_id: item.assessment_id || item.id || null,
        assignment_id: item.assignment_id || null,
        pt_no: mrd,
        patient_id: patientId,
        patientSlNo: patientId,
        pat_details_slno: patientId,
        patientName: ptName,
        mrdNo: mrd,
        dob: dobStr,
        edd: eddStr,
        ageYears: yrAge,
        ageMonths: moAge,
        gender: sex,
        mobile: item.ptc_mobile || item.mobile || '',
        date: item.assessment_date ? new Date(item.assessment_date).toISOString().split('T')[0] : (item.date || ''),
        referredBy: item.referred_by || item.referredBy || '',
        informant: item.informant || '',
        complaints: item.chief_complaints || item.complaints || '',
        selectedComplaints: item.chief_complaints ? String(item.chief_complaints).split(', ') : [],
        birthWeight: item.birth_weight || item.birthWeight || '',
        birthOrder: item.birth_order || item.birthOrder || '1',
        antenatal: item.antenatal_history || item.antenatal || '',
        natal: item.natal_history || item.natal || '',
        postnatal: item.postnatal_history || item.postnatal || '',
        pastHistory: item.past_history || item.pastHistory || '',
        familyHistory: item.family_history || item.familyHistory || '',
        milestones,
        examinationFindings: item.examination_findings || item.examinationFindings || '',
        weightKg: item.weight_kg || item.weightKg || '',
        heightCm: item.height_cm || item.heightCm || '',
        hcCm: item.hc_cm || item.hcCm || '',
        assessments,
        otherAssessmentsNotes: item.other_assessments_notes || item.otherAssessmentsNotes || '',
        comments: item.clinical_comments || item.comments || '',
        impressions: item.impressions || '',
        treatmentPlan: item.treatment_plan || item.treatmentPlan || '',
        followUp: followUpText || item.followUp || (item.follow_up_date ? new Date(item.follow_up_date).toISOString().split('T')[0] : ''),
        followUpDate: item.followUpDate || (item.follow_up_date ? new Date(item.follow_up_date).toISOString().split('T')[0] : ''),
        examinerName: item.examiner_name || item.examinerName || '',
        examinerSignature: item.examiner_signature || item.examinerSignature || '',
        mainCreatedDate: item.main_created_date || item.created_date || '',
        mainCreatedBy: item.main_created_by || item.created_by || ''
      };
    } catch (error) {
      console.error('mapRecordToForm ERROR:', error, item);
      return null;
    }
  };

  const handleOpenFormModal = (asm) => {
    try {
      const mapped = mapRecordToForm(asm);
      if (!mapped) return;
      setModalRecord(mapped);
      setIsModalOpen(true);
      if (setSelectedHistoryForm) setSelectedHistoryForm(mapped);
      if (setForm) setForm(mapped);
      if (setSelectedPatientId) setSelectedPatientId(mapped.patient_id || mapped.pt_no || null);
    } catch (error) {
      console.error('handleOpenFormModal ERROR:', error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalRecord(null);
  };

  const handleReset = () => {
    setSelectedDate('');
    setSearchTerm('');
    if (refetch) refetch();
  };

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <Card
        variant="outlined"
        sx={{
          p: 3,
          borderRadius: 'xl',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: 'sm'
        }}
      >
        {/* Header & Date Filter Controls */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <CalendarMonth color="primary" sx={{ fontSize: 28 }} />
            <Box>
              <Typography level="title-md" sx={{ fontWeight: 800 }}>
                View Inserted Clinical Assessment Forms
              </Typography>
              <Typography level="body-xs" color="neutral">
                Filter inserted patient assessment records by assessment date (Joined across 5 Database Tables)
              </Typography>
            </Box>
          </Box>

          {/* Date Filter & Search Inputs */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Input
              type="date"
              size="sm"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              startDecorator={<CalendarMonth color="primary" sx={{ fontSize: 18 }} />}
              sx={{ borderRadius: 'md', bgcolor: 'background.surface', fontWeight: 600 }}
            />

            <Input
              placeholder="Search patient name or MRD..."
              size="sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              startDecorator={<Search sx={{ fontSize: 18 }} />}
              sx={{ borderRadius: 'md', bgcolor: 'background.surface', width: 220 }}
            />

            <Button
              size="sm"
              variant="soft"
              color="primary"
              onClick={() => setSelectedDate(todayStr)}
              sx={{ borderRadius: 'md', fontWeight: 700 }}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant="plain"
              color="neutral"
              onClick={handleReset}
              startDecorator={<RotateLeft sx={{ fontSize: 16 }} />}
              sx={{ borderRadius: 'md', fontSize: '12px' }}
            >
              Reset
            </Button>
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Quick Stats Banner */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
          <Chip size="md" variant="soft" color="primary" sx={{ fontWeight: 700 }}>
            Date Filter: {selectedDate || 'All Inserted Records'}
          </Chip>
          <Chip size="md" variant="soft" color="neutral" sx={{ fontWeight: 700 }}>
            {filteredAssessments.length} Record(s) Found
          </Chip>
          {isLoading && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size="sm" />
              <Typography level="body-xs" color="neutral">Fetching from database...</Typography>
            </Box>
          )}
        </Box>

        {/* Assessment Cards Grid */}
        {filteredAssessments.length === 0 ? (
          <Sheet sx={{ textAlign: 'center', p: 5, bgcolor: 'background.level1', borderRadius: 'lg', border: '1px dashed', borderColor: 'neutral.outlinedBorder', my: 'auto' }}>
            <Info sx={{ fontSize: 44, color: 'neutral.outlinedBorder', mb: 1.5 }} />
            <Typography level="title-sm" color="neutral" sx={{ fontWeight: 700 }}>
              No Clinical Assessment Forms Found for {selectedDate || 'Selected Criteria'}
            </Typography>
            <Typography level="body-xs" color="neutral" sx={{ mt: 0.5, mb: 2 }}>
              Try selecting a different assessment date or clear filters to view all historical records.
            </Typography>
            <Button size="sm" variant="outlined" color="primary" onClick={() => setSelectedDate('')}>
              Show All Inserted Forms
            </Button>
          </Sheet>
        ) : (
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
              '-ms-overflow-style': 'none',
              pr: 0.5
            }}
          >
            <Grid container spacing={2.5}>
              {filteredAssessments.map((asm, idx) => {
                const mapped = mapRecordToForm(asm);
                if (!mapped) return null;
                return (
                  <Grid xs={12} sm={6} md={4} key={asm.assessment_id || idx}>
                    <Card
                      variant="outlined"
                      sx={{
                        p: 2.5,
                        borderRadius: 'lg',
                        boxShadow: 'sm',
                        cursor: 'pointer',
                        bgcolor: 'background.surface',
                        '&:hover': {
                          borderColor: 'primary.outlinedBorder',
                          bgcolor: 'background.level1',
                          transform: 'translateY(-2px)',
                          boxShadow: 'md'
                        },
                        transition: 'all 0.2s'
                      }}
                      onClick={() => handleOpenFormModal(asm)}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                          <Typography level="title-md" sx={{ fontWeight: 800, color: 'primary.plainColor' }}>
                            👤 {mapped.patientName}
                          </Typography>
                          <Typography level="body-xs" color="neutral" sx={{ mt: 0.5, fontWeight: 600 }}>
                            MRD: {mapped.mrdNo} | {mapped.gender}
                          </Typography>
                        </Box>
                        <Badge color="success" size="sm" variant="soft" sx={{ borderRadius: 'xs' }}>
                          INSERTED
                        </Badge>
                      </Box>

                      <Divider sx={{ my: 1.5 }} />

                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8, fontSize: '12px' }}>
                        <Typography level="body-xs" color="neutral">
                          <strong>Date of Assessment:</strong> {mapped.date || '-'}
                        </Typography>
                        <Typography level="body-xs" color="neutral">
                          <strong>DOB:</strong> {mapped.dob || '-'} {mapped.edd ? `| EDD: ${mapped.edd}` : ''} ({mapped.ageYears ? `${mapped.ageYears}y ` : ''}{mapped.ageMonths ? `${mapped.ageMonths}m` : ''})
                        </Typography>
                        <Typography level="body-xs" color="neutral">
                          <strong>Referred By:</strong> {mapped.referredBy || 'Outpatient Paediatrics'}
                        </Typography>
                        <Typography level="body-xs" color="neutral" sx={{ textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                          <strong>Chief Complaints:</strong> {mapped.complaints || 'None reported'}
                        </Typography>
                        {mapped.impressions && (
                          <Typography level="body-xs" color="primary" sx={{ fontStyle: 'italic', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                            <strong>Impression:</strong> {mapped.impressions}
                          </Typography>
                        )}
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, gap: 1 }}>
                        <Typography level="body-xs" color="neutral" sx={{ fontSize: '11px', fontStyle: 'italic', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          Examiner: {mapped.examinerName || 'Clinical Examiner'}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="xs"
                            variant="outlined"
                            color="warning"
                            startDecorator={<Edit sx={{ fontSize: 13 }} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (setForm) setForm(mapped);
                              if (setSelectedHistoryForm) setSelectedHistoryForm(mapped);
                              if (setSelectedPatientId) setSelectedPatientId(mapped.patient_id || mapped.pt_no || null);
                              if (setActiveSubTab) setActiveSubTab(0);
                            }}
                            sx={{ borderRadius: 'md', fontWeight: 600 }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="xs"
                            variant="solid"
                            color="primary"
                            startDecorator={<Visibility sx={{ fontSize: 13 }} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenFormModal(asm);
                            }}
                            sx={{ borderRadius: 'md', fontWeight: 600 }}
                          >
                            View Record
                          </Button>
                        </Box>
                      </Box>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        )}
      </Card>

      {/* POPUP FORM MODAL FOR VIEWING CLINICAL ASSESSMENT DETAILS (OFFICIAL HOSPITAL FORM FORMAT) */}
      <Modal open={isModalOpen} onClose={handleCloseModal}>
        <ModalDialog
          variant="outlined"
          layout="center"
          sx={{
            maxWidth: '920px',
            width: '95vw',
            maxHeight: '90vh',
            overflowY: 'auto',
            borderRadius: 'xl',
            p: 4,
            boxShadow: 'xl',
            bgcolor: 'background.surface',
            border: '2px solid',
            borderColor: 'primary.outlinedBorder'
          }}
        >
          <ModalClose />

          {modalRecord && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Header Letterhead */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, pr: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ width: 48, height: 48, borderRadius: 'md', bgcolor: 'primary.solidBg', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <LocalHospital sx={{ fontSize: 30 }} />
                  </Box>
                  <Box>
                    <Typography level="title-lg" sx={{ fontWeight: 900, color: 'primary.plainColor', letterSpacing: 0.5 }}>
                      TRAVANCORE MEDICAL COLLEGE HOSPITAL
                    </Typography>
                    <Typography level="body-xs" sx={{ fontWeight: 700, color: 'neutral.plainColor', opacity: 0.9 }}>
                      A Unit of Quilon Medical Trust — Child Development Centre (CDC)
                    </Typography>
                  </Box>
                </Box>

              </Box>

              <Divider sx={{ borderBottom: '3px double', borderColor: 'primary.solidBg' }} />

              {/* Form Title Banner */}
              <Sheet
                variant="solid"
                color="primary"
                sx={{
                  textAlign: 'center',
                  py: 1.5,
                  px: 2,
                  borderRadius: 'md',
                  boxShadow: 'xs',
                  bgcolor: '#0f2942'
                }}
              >
                <Typography level="title-lg" sx={{ fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', color: '#ffffff' }}>
                  OUTPATIENT INITIAL ASSESSMENT FORM
                </Typography>
                <Typography level="body-xs" sx={{ fontStyle: 'italic', color: '#cbd5e1', fontWeight: 600 }}>
                  DEVELOPMENTAL PAEDIATRICS DIVISION
                </Typography>
              </Sheet>

              {/* Form Section I: Patient Demographics & Identification */}
              <Box sx={{ border: '2px solid', borderColor: 'neutral.outlinedBorder', borderRadius: 'md', overflow: 'hidden' }}>
                <Box sx={{ bgcolor: 'neutral.softBg', px: 2, py: 1, borderBottom: '1px solid', borderColor: 'neutral.outlinedBorder' }}>
                  <Typography level="title-xs" sx={{ fontWeight: 800, color: 'primary.plainColor', textTransform: 'uppercase' }}>
                    I. PATIENT DEMOGRAPHICS & IDENTIFICATION
                  </Typography>
                </Box>
                <Grid container borderAxis="bothBetween" sx={{ bgcolor: '#ffffff' }}>
                  <Grid xs={12} sm={6} md={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Child Name</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800, color: '#0f172a' }}>{modalRecord.patientName || '---'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={6} md={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>MRD Number</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800, color: 'primary.plainColor' }}>{modalRecord.mrdNo || '---'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={6} md={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Date of Assessment</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.date || '---'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={6} md={3} sx={{ p: 1.5, borderBottom: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>DOB / EDD</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                      {modalRecord.dob || '---'} {modalRecord.edd ? `(EDD: ${modalRecord.edd})` : ''}
                    </Typography>
                  </Grid>

                  <Grid xs={12} sm={6} md={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Gender</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>{modalRecord.gender || '---'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={6} md={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Current Age</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                      {modalRecord.ageYears ? `${modalRecord.ageYears} yrs ` : ''}
                      {modalRecord.ageMonths ? `${modalRecord.ageMonths} mos` : '---'}
                    </Typography>
                  </Grid>
                  <Grid xs={12} sm={6} md={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Mobile Number</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>{modalRecord.mobile || '---'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={6} md={3} sx={{ p: 1.5, borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Referred By</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>{modalRecord.referredBy || '---'}</Typography>
                  </Grid>

                  <Grid xs={12} sm={6} md={6} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Informant Relationship</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>{modalRecord.informant || 'Not specified'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={6} md={6} sx={{ p: 1.5, bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Assessment Ref / ID</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>Assessment #{modalRecord.assessment_id || '---'} {modalRecord.assignment_id ? `(Assignment #${modalRecord.assignment_id})` : ''}</Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Form Section II: Chief Complaints */}
              <Box sx={{ border: '2px solid', borderColor: 'neutral.outlinedBorder', borderRadius: 'md', overflow: 'hidden' }}>
                <Box sx={{ bgcolor: 'neutral.softBg', px: 2, py: 1, borderBottom: '1px solid', borderColor: 'neutral.outlinedBorder' }}>
                  <Typography level="title-xs" sx={{ fontWeight: 800, color: 'primary.plainColor', textTransform: 'uppercase' }}>
                    II. CHIEF COMPLAINTS
                  </Typography>
                </Box>
                <Box sx={{ p: 2, bgcolor: '#ffffff', borderLeft: '4px solid #0284c7' }}>
                  <Typography level="body-sm" sx={{ fontStyle: 'italic', fontWeight: 600, color: '#0f172a' }}>
                    "{modalRecord.complaints || 'No specific complaints recorded.'}"
                  </Typography>
                </Box>
              </Box>

              {/* Form Section III: Medical & Birth History */}
              <Box sx={{ border: '2px solid', borderColor: 'neutral.outlinedBorder', borderRadius: 'md', overflow: 'hidden' }}>
                <Box sx={{ bgcolor: 'neutral.softBg', px: 2, py: 1, borderBottom: '1px solid', borderColor: 'neutral.outlinedBorder' }}>
                  <Typography level="title-xs" sx={{ fontWeight: 800, color: 'primary.plainColor', textTransform: 'uppercase' }}>
                    III. MEDICAL & PERINATAL HISTORY
                  </Typography>
                </Box>
                <Grid container borderAxis="bothBetween" sx={{ bgcolor: '#ffffff' }}>
                  <Grid xs={6} sm={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Birth Weight</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.birthWeight ? `${modalRecord.birthWeight} kg` : '---'}</Typography>
                  </Grid>
                  <Grid xs={6} sm={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Birth Order</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.birthOrder || '---'}</Typography>
                  </Grid>
                  <Grid xs={6} sm={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Antenatal History</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>{modalRecord.antenatal || 'Normal'}</Typography>
                  </Grid>
                  <Grid xs={6} sm={3} sx={{ p: 1.5, borderBottom: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Natal / Delivery</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>{modalRecord.natal || 'Normal'}</Typography>
                  </Grid>

                  <Grid xs={12} sm={4} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Postnatal History</Typography>
                    <Typography level="body-sm" sx={{ fontWeight: 600 }}>{modalRecord.postnatal || 'Normal'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={4} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Past Medical History</Typography>
                    <Typography level="body-sm" sx={{ fontWeight: 600 }}>{modalRecord.pastHistory || 'Normal'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={4} sx={{ p: 1.5 }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Family History</Typography>
                    <Typography level="body-sm" sx={{ fontWeight: 600 }}>{modalRecord.familyHistory || 'Normal'}</Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Form Section IV: Anthropometry & Developmental Milestones */}
              <Box sx={{ border: '2px solid', borderColor: 'neutral.outlinedBorder', borderRadius: 'md', overflow: 'hidden' }}>
                <Box sx={{ bgcolor: 'neutral.softBg', px: 2, py: 1, borderBottom: '1px solid', borderColor: 'neutral.outlinedBorder' }}>
                  <Typography level="title-xs" sx={{ fontWeight: 800, color: 'primary.plainColor', textTransform: 'uppercase' }}>
                    IV. ANTHROPOMETRY & DEVELOPMENTAL MILESTONES
                  </Typography>
                </Box>
                <Grid container borderAxis="bothBetween" sx={{ bgcolor: '#ffffff' }}>
                  <Grid xs={4} sm={2} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Weight</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.weightKg ? `${modalRecord.weightKg} kg` : '---'}</Typography>
                  </Grid>
                  <Grid xs={4} sm={2} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Height / Length</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.heightCm ? `${modalRecord.heightCm} cm` : '---'}</Typography>
                  </Grid>
                  <Grid xs={4} sm={2} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Head Circ.</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.hcCm ? `${modalRecord.hcCm} cm` : '---'}</Typography>
                  </Grid>
                  <Grid xs={6} sm={3} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Gross Motor</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.milestones?.grossMotor || 'Normal'}</Typography>
                  </Grid>
                  <Grid xs={6} sm={3} sx={{ p: 1.5, borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Fine Motor</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.milestones?.fineMotor || 'Normal'}</Typography>
                  </Grid>

                  <Grid xs={12} sm={6} sx={{ p: 1.5, borderRight: '1px solid #e2e8f0' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Language / Expressive</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.milestones?.language || 'Normal'}</Typography>
                  </Grid>
                  <Grid xs={12} sm={6} sx={{ p: 1.5, bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Personal & Social</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800 }}>{modalRecord.milestones?.personalSocial || 'Normal'}</Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Form Section V: Examination Findings & CDC Assessment Matrix */}
              <Box sx={{ border: '2px solid', borderColor: 'neutral.outlinedBorder', borderRadius: 'md', overflow: 'hidden' }}>
                <Box sx={{ bgcolor: 'neutral.softBg', px: 2, py: 1, borderBottom: '1px solid', borderColor: 'neutral.outlinedBorder' }}>
                  <Typography level="title-xs" sx={{ fontWeight: 800, color: 'primary.plainColor', textTransform: 'uppercase' }}>
                    V. STANDARDIZED CDC ASSESSMENT MATRIX & FINDINGS
                  </Typography>
                </Box>
                <Box sx={{ p: 2, bgcolor: '#ffffff' }}>
                  {modalRecord.examinationFindings && (
                    <Box sx={{ mb: 2, p: 1.5, bgcolor: '#f8fafc', borderRadius: 'sm', border: '1px solid #e2e8f0' }}>
                      <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Clinical Examination Findings:</Typography>
                      <Typography level="body-sm" sx={{ fontWeight: 600, color: '#0f172a' }}>{modalRecord.examinationFindings}</Typography>
                    </Box>
                  )}
                  <Table size="sm" borderAxis="bothBetween" variant="outlined" sx={{ width: '100%' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f1f5f9' }}>
                        <th style={{ width: '40px' }}>Sn.</th>
                        <th>CDC Scale / Assessment</th>
                        <th>Grading / Result</th>
                        <th>Clinical Notes / Findings</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.keys(modalRecord.assessments || {})
                        .filter(key => modalRecord.assessments[key]?.active)
                        .map((key, idx) => {
                          const asm = modalRecord.assessments[key];
                          return (
                            <tr key={key}>
                              <td>{idx + 1}</td>
                              <td style={{ fontWeight: 700 }}>{key.toUpperCase()}</td>
                              <td>
                                <Badge color="primary" variant="soft" sx={{ borderRadius: 'xs', fontWeight: 700 }}>
                                  {asm.grading || 'Completed'}
                                </Badge>
                              </td>
                              <td>
                                {asm.headControl || asm.sitting || asm.standing ? (
                                  <Typography level="body-xs">
                                    {asm.headControl ? `Head: ${asm.headControl} ` : ''}
                                    {asm.sitting ? `| Sit: ${asm.sitting} ` : ''}
                                    {asm.standing ? `| Stand: ${asm.standing}` : ''}
                                  </Typography>
                                ) : (
                                  <Typography level="body-xs" sx={{ fontStyle: 'italic' }}>
                                    Normal assessment response
                                  </Typography>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      {Object.keys(modalRecord.assessments || {}).filter(key => modalRecord.assessments[key]?.active).length === 0 && (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', fontStyle: 'italic', color: '#64748b', padding: '12px' }}>
                            Initial assessment recorded. Specific CDC scales pending.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                  {modalRecord.otherAssessmentsNotes && (
                    <Box sx={{ mt: 2, p: 1.5, bgcolor: '#f8fafc', borderRadius: 'sm', border: '1px solid #e2e8f0' }}>
                      <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Other Assessment Notes:</Typography>
                      <Typography level="body-sm" sx={{ fontWeight: 600 }}>{modalRecord.otherAssessmentsNotes}</Typography>
                    </Box>
                  )}
                </Box>
              </Box>

              {/* Form Section VI: Clinical Impressions, Treatment Plan & Signatures */}
              <Box sx={{ border: '2px solid', borderColor: 'neutral.outlinedBorder', borderRadius: 'md', overflow: 'hidden' }}>
                <Box sx={{ bgcolor: 'neutral.softBg', px: 2, py: 1, borderBottom: '1px solid', borderColor: 'neutral.outlinedBorder' }}>
                  <Typography level="title-xs" sx={{ fontWeight: 800, color: 'primary.plainColor', textTransform: 'uppercase' }}>
                    VI. CLINICAL IMPRESSIONS, TREATMENT PLAN & SIGNATURES
                  </Typography>
                </Box>
                <Box sx={{ p: 2.5, bgcolor: '#ffffff' }}>
                  <Grid container spacing={2}>
                    <Grid xs={12} sm={6}>
                      <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Clinical Impressions:</Typography>
                      <Typography level="body-sm" sx={{ fontWeight: 700, color: '#0f172a', mb: 1 }}>
                        {modalRecord.impressions || 'Routine developmental assessment.'}
                      </Typography>
                    </Grid>
                    <Grid xs={12} sm={6}>
                      <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Treatment Plan & Intervention:</Typography>
                      <Typography level="body-sm" sx={{ fontWeight: 700, color: '#0f172a', mb: 1 }}>
                        {modalRecord.treatmentPlan || 'No immediate interventions required.'}
                      </Typography>
                    </Grid>

                    <Grid xs={12} sm={6}>
                      <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Follow-up Advice / Date:</Typography>
                      <Typography level="body-sm" sx={{ fontWeight: 700, color: '#0f172a', mb: 1 }}>
                        {modalRecord.followUp || 'As needed'}
                      </Typography>
                    </Grid>
                    <Grid xs={12} sm={6}>
                      <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Clinical Comments & Remarks:</Typography>
                      <Typography level="body-sm" sx={{ fontWeight: 600, color: '#0f172a', mb: 1 }}>
                        {modalRecord.comments || 'None'}
                      </Typography>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 2.5 }} />

                  {/* Examiner Formal Signatures Box */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', pt: 1, px: 2 }}>
                    <Box>
                      <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Examiner Name:</Typography>
                      <Typography level="title-sm" sx={{ fontWeight: 800, color: '#0f172a' }}>
                        {modalRecord.examinerName || 'Clinical Examiner'}
                      </Typography>
                      <Typography level="body-xs" color="neutral" sx={{ fontStyle: 'italic' }}>
                        Travancore Medical College Hospital — CDC
                      </Typography>
                    </Box>

                    <Box sx={{ textAlign: 'right' }}>
                      <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Examiner Signature:</Typography>
                      <Typography level="title-sm" sx={{ fontWeight: 800, color: '#0284c7', fontStyle: 'italic', textDecoration: 'underline' }}>
                        {modalRecord.examinerSignature || 'Amal'}
                      </Typography>
                      {modalRecord.mainCreatedDate && (
                        <Typography level="body-xs" color="neutral" sx={{ fontSize: '11px', mt: 0.5 }}>
                          Recorded: {modalRecord.mainCreatedDate}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              </Box>

              {/* Modal Footer Actions */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 1 }}>
                <Button
                  size="sm"
                  variant="outlined"
                  color="warning"
                  onClick={() => {
                    if (modalRecord) {
                      if (setForm) setForm(modalRecord);
                      if (setSelectedHistoryForm) setSelectedHistoryForm(modalRecord);
                      if (setSelectedPatientId) setSelectedPatientId(modalRecord.patient_id || modalRecord.pt_no || null);
                      handleCloseModal();
                      if (setActiveSubTab) setActiveSubTab(0);
                    }
                  }}
                  startDecorator={<Edit />}
                  sx={{ borderRadius: 'md', fontWeight: 700 }}
                >
                  Edit / Modify Form
                </Button>
                <Button
                  size="sm"
                  variant="outlined"
                  color="neutral"
                  onClick={handleCloseModal}
                  startDecorator={<Close />}
                  sx={{ borderRadius: 'md', fontWeight: 700 }}
                >
                  Close Form
                </Button>
                <Button
                  size="sm"
                  variant="solid"
                  color="primary"
                  onClick={() => {
                    const rec = modalRecord;
                    handleCloseModal();
                    if (rec) {
                      if (setSelectedHistoryForm) setSelectedHistoryForm(rec);
                      if (setForm) setForm(rec);
                    }
                    if (setIsPreviewOpen) setIsPreviewOpen(true);
                  }}
                  startDecorator={<Print />}
                  sx={{ borderRadius: 'md', fontWeight: 800 }}
                >
                  Print Report Layout
                </Button>
              </Box>
            </Box>
          )}
        </ModalDialog>
      </Modal>
    </Box>
  );
}
