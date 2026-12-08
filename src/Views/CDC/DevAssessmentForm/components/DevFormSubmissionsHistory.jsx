import React, { useState } from 'react';
import {
  Card, Typography, Box, Table, Input, Chip, Button, Divider, CircularProgress,
  Modal, ModalDialog, ModalClose, Avatar, Grid
} from '@mui/joy';
import { History, Search, Print, CalendarMonth, RotateLeft, LocalHospital, Visibility, Close, Info } from '@mui/icons-material';
import { useDevAssessmentsByDate } from '../../../../commonApi/commonApi';

export default function DevFormSubmissionsHistory({
  historySearchQuery = '',
  setHistorySearchQuery,
  filteredHistory: localFilteredHistory = [],
  setSelectedHistoryForm,
  setIsPreviewOpen
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState('');
  const [searchTerm, setSearchTerm] = useState(historySearchQuery || '');
  const [modalRecord, setModalRecord] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch inserted developmental assessments by selected date directly from backend 7-table SQL JOIN
  const { data: dateDevAssessments = [], isLoading, isError, refetch } = useDevAssessmentsByDate(selectedDate, selectedDate);

  // Combine fetched date assessments with local submittedDevAssessments if any
  const combinedAssessments = dateDevAssessments.length > 0 ? dateDevAssessments : (localFilteredHistory || []);

  const safeParseJSON = (val, fallback = []) => {
    if (!val) return fallback;
    if (typeof val === 'object') return val;
    try { return JSON.parse(val); } catch (e) { return fallback; }
  };

  const mapDbRecordToDevForm = (item = {}) => {
    if (!item) return null;
    const ptName = item.ptc_ptname || item.name || (item.pt_no ? `Patient (${item.pt_no})` : 'Unknown Patient');
    const mrd = item.patient_mrd_no || item.pt_no || item.mrdNo || '';
    const dobStr = item.ptd_dob ? new Date(item.ptd_dob).toISOString().split('T')[0] : (item.dob || '');
    const sex = item.ptc_sex || item.gender || '';
    const yrAge = item.ptn_yearage !== undefined && item.ptn_yearage !== null ? String(item.ptn_yearage) : String(item.ageYears || '');
    const moAge = item.ptn_monthage !== undefined && item.ptn_monthage !== null ? String(item.ptn_monthage) : String(item.ageMonths || '');

    return {
      id: item.dev_id || item.id || `dev_${Date.now()}`,
      dev_id: item.dev_id || null,
      assignment_id: item.assignment_id || null,
      name: ptName,
      mrdNo: mrd,
      pt_no: mrd,
      dob: dobStr,
      gender: sex,
      ageYears: yrAge,
      ageMonths: moAge,
      mobile: item.ptc_mobile || item.mobile || '',
      date: item.assessment_date ? new Date(item.assessment_date).toISOString().split('T')[0] : (item.date || ''),
      time: item.assessment_time || item.time || '',
      timePeriod: item.timePeriod || 'AM',
      referredBy: item.referred_by || item.referredBy || '',
      informant: item.informant || '',
      edd: item.edd ? new Date(item.edd).toISOString().split('T')[0] : (item.edd || ''),
      presentingComplaints: item.presenting_complaints || item.presentingComplaints || '',
      selectedComplaints: safeParseJSON(item.selected_complaints_json || item.selectedComplaints),
      inattention: item.inattention_flag === 1 || Boolean(item.inattention),
      speechRegression: item.speech_regression_flag === 1 || Boolean(item.speechRegression),
      screenTime: item.screen_time_flag === 1 || Boolean(item.screenTime),
      familyHistory: item.family_history || item.familyHistory || '',
      medicalHistory: item.medical_history || item.medicalHistory || '',
      birthHistory: item.birth_history || item.birthHistory || '',
      developmentalHistory: item.developmental_history || item.developmentalHistory || '',
      grossMotorAge: item.gross_motor_age || 'Normal',
      fineMotorAge: item.fine_motor_age || 'Normal',
      languageExpressiveAge: item.language_expressive_age || 'Normal',
      tdscResult: item.tdsc_result || item.tdscResult || '',
      tdscNotes: item.tdsc_notes || item.tdscNotes || '',
      lestResult: item.lest_result || item.lestResult || '',
      lestNotes: item.lest_notes || item.lestNotes || '',
      ddstResult: item.ddst_result || item.ddstResult || '',
      ddstNotes: item.ddst_notes || item.ddstNotes || '',
      vsmsResult: item.vsms_result || item.vsmsResult || '',
      vsmsNotes: item.vsms_notes || item.vsmsNotes || '',
      tabcResult: item.tabc_result || item.tabcResult || '',
      tabcNotes: item.tabc_notes || item.tabcNotes || '',
      mchatResult: item.mchat_result || item.mchatResult || '',
      mchatNotes: item.mchat_notes || item.mchatNotes || '',
      othersResult: item.others_result || item.othersResult || '',
      othersNotes: item.others_notes || item.othersNotes || '',
      weight: item.weight_kg || item.weight || '',
      heightLength: item.height_length_cm || item.heightLength || '',
      headCircumference: item.head_circumference_cm || item.headCircumference || '',
      cdcGrading: item.cdc_grading || item.cdcGrading || '',
      atAngles: item.at_angles || item.atAngles || '',
      comments: item.comments || '',
      em_id: item.em_id || null,
      examinerName: item.examiner_name || item.examinerName || '',
      signature: item.examiner_signature || item.signature || '',
      mainCreatedDate: item.main_created_date || item.created_date || ''
    };
  };

  // Filter assessments by search term
  const filteredList = combinedAssessments.filter(asm => {
    const term = (searchTerm || '').toLowerCase().trim();
    if (!term) return true;
    const name = String(asm.ptc_ptname || asm.name || '').toLowerCase();
    const mrd = String(asm.patient_mrd_no || asm.pt_no || asm.mrdNo || '').toLowerCase();
    return name.includes(term) || mrd.includes(term);
  });

  const handleOpenFormModal = (item) => {
    const mapped = mapDbRecordToDevForm(item);
    if (!mapped) return;
    setModalRecord(mapped);
    setIsModalOpen(true);
    if (setSelectedHistoryForm) setSelectedHistoryForm(mapped);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalRecord(null);
  };

  const handleReset = () => {
    setSelectedDate('');
    setSearchTerm('');
    if (setHistorySearchQuery) setHistorySearchQuery('');
    if (refetch) refetch();
  };

  return (
    <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
      {/* Header Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <History color="primary" sx={{ fontSize: 26 }} />
          <Box>
            <Typography level="title-md" sx={{ fontWeight: 800 }}>
              View Inserted Developmental Assessment Forms
            </Typography>
            <Typography level="body-xs" color="neutral">
              Filter inserted developmental assessment records by date (Joined with therapy_patient across 7 DB tables)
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
            size="sm"
            placeholder="Search by Patient Name or MRD..."
            startDecorator={<Search />}
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              if (setHistorySearchQuery) setHistorySearchQuery(e.target.value);
            }}
            sx={{ width: 260, borderRadius: 'md' }}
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

      {/* Quick Status Bar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
        <Chip size="sm" variant="soft" color="primary" sx={{ fontWeight: 700 }}>
          Filter Date: {selectedDate || 'All Inserted Records'}
        </Chip>
        <Chip size="sm" variant="soft" color="neutral" sx={{ fontWeight: 700 }}>
          {filteredList.length} Record(s) Found
        </Chip>
        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size="sm" />
            <Typography level="body-xs" color="neutral">Fetching from database...</Typography>
          </Box>
        )}
      </Box>

      {/* Main Records Table */}
      <Table variant="outlined" size="sm" sx={{ '& th': { bgcolor: 'background.level1', fontWeight: 700 } }}>
        <thead>
          <tr>
            <th>Date / Time</th>
            <th>Patient Name</th>
            <th>MRD No</th>
            <th>Gender / Age</th>
            <th>TDSC</th>
            <th>LEST</th>
            <th>DDST</th>
            <th>Weight</th>
            <th>Examiner</th>
            <th style={{ textAlign: 'center' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredList.length === 0 ? (
            <tr>
              <td colSpan={10} style={{ textAlign: 'center', padding: '30px' }}>
                <Typography level="body-sm" color="neutral">No saved developmental assessments found.</Typography>
              </td>
            </tr>
          ) : (
            filteredList.map((item, idx) => {
              const rec = mapDbRecordToDevForm(item);
              if (!rec) return null;
              return (
                <tr key={rec.id || idx}>
                  <td>{rec.date || '-'} {rec.time ? `(${rec.time} ${rec.timePeriod})` : ''}</td>
                  <td style={{ fontWeight: 700, color: '#0f2942' }}>{rec.name}</td>
                  <td><Chip size="sm" variant="soft" color="primary" sx={{ fontWeight: 700 }}>{rec.mrdNo}</Chip></td>
                  <td>{rec.gender}, {rec.ageYears ? `${rec.ageYears}y ` : ''}{rec.ageMonths ? `${rec.ageMonths}m` : ''}</td>
                  <td>
                    <Chip size="sm" color={String(rec.tdscResult).toLowerCase().includes('delay') ? 'danger' : 'success'} variant="soft">
                      {rec.tdscResult || 'Normal'}
                    </Chip>
                  </td>
                  <td>
                    <Chip size="sm" color="neutral" variant="soft">
                      {rec.lestResult || 'Normal'}
                    </Chip>
                  </td>
                  <td>
                    <Chip size="sm" color={String(rec.ddstResult).toLowerCase().includes('delay') ? 'warning' : 'neutral'} variant="soft">
                      {rec.ddstResult || 'Normal'}
                    </Chip>
                  </td>
                  <td>{rec.weight ? `${rec.weight} kg` : '-'}</td>
                  <td>{rec.examinerName || 'Clinical Examiner'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <Button
                      size="sm"
                      variant="soft"
                      color="primary"
                      startDecorator={<Visibility sx={{ fontSize: 15 }} />}
                      onClick={() => handleOpenFormModal(item)}
                      sx={{ borderRadius: 'md', fontWeight: 700 }}
                    >
                      View & Print
                    </Button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </Table>

      {/* POPUP FORM MODAL FOR VIEWING INSERTED DEVELOPMENTAL ASSESSMENT FORM DETAILS */}
      <Modal open={isModalOpen} onClose={handleCloseModal}>
        <ModalDialog
          variant="outlined"
          layout="center"
          sx={{
            maxWidth: '880px',
            width: '95vw',
            maxHeight: '90vh',
            overflowY: 'auto',
            borderRadius: 'xl',
            p: 3.5,
            boxShadow: 'xl',
            bgcolor: 'background.surface',
            border: '2px solid',
            borderColor: 'primary.outlinedBorder'
          }}
        >
          <ModalClose />

          {modalRecord && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Header Actions */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography level="title-md" startDecorator={<Print color="primary" />} sx={{ fontWeight: 800 }}>
                  Official Developmental Assessment Record
                </Typography>
                <Button
                  variant="solid"
                  color="primary"
                  size="sm"
                  startDecorator={<Print />}
                  onClick={() => window.print()}
                  sx={{ borderRadius: 'md', fontWeight: 800 }}
                >
                  Print Document
                </Button>
              </Box>

              {/* Printable Medical Form Document */}
              <Box id="printable-assessment-document" sx={{ bgcolor: '#ffffff', color: '#0f172a', p: 3, border: '2px solid #cbd5e1', borderRadius: 'md' }}>
                {/* TMCH Hospital Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #0f172a', pb: 2, mb: 2 }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Avatar variant="solid" color="primary" sx={{ width: 50, height: 50, bgcolor: '#0f766e' }}>
                      <LocalHospital sx={{ fontSize: 32 }} />
                    </Avatar>
                    <Box>
                      <Typography level="title-lg" sx={{ fontWeight: 900, color: '#0f766e', letterSpacing: '0.5px' }}>
                        TRAVANCORE MEDICAL COLLEGE HOSPITAL
                      </Typography>
                      <Typography level="body-xs" sx={{ fontWeight: 700, color: '#475569' }}>
                        A Unit of Quilon Medical Trust | Child Development Centre (CDC)
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ textAlign: 'right' }}>
                    <Typography level="title-sm" sx={{ fontWeight: 800, color: '#0f172a' }}>
                      DEVELOPMENTAL ASSESSMENT FORM
                    </Typography>
                    <Typography level="body-xs" sx={{ color: '#64748b' }}>
                      Doc ID: TMCH/CDC/DVA/002 | 04/2024_Ver001
                    </Typography>
                  </Box>
                </Box>

                {/* Patient Demographics Form Table */}
                <Table size="sm" borderAxis="all" sx={{ mb: 2, '& td, & th': { p: 1, fontSize: '0.85rem' } }}>
                  <tbody>
                    <tr>
                      <td style={{ fontWeight: 'bold', width: '14%', backgroundColor: '#f8fafc' }}>Name of Child</td>
                      <td style={{ width: '36%', fontWeight: 700 }}>{modalRecord.name || '-'}</td>
                      <td style={{ fontWeight: 'bold', width: '12%', backgroundColor: '#f8fafc' }}>EDD</td>
                      <td style={{ width: '15%' }}>{modalRecord.edd || '-'}</td>
                      <td style={{ fontWeight: 'bold', width: '10%', backgroundColor: '#f8fafc' }}>Date</td>
                      <td style={{ width: '13%', fontWeight: 700 }}>{modalRecord.date || '-'}</td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Date of Birth</td>
                      <td>{modalRecord.dob || '-'}</td>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Age</td>
                      <td>{modalRecord.ageYears || 0} yr {modalRecord.ageMonths || 0} mth</td>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>MRD No.</td>
                      <td style={{ fontWeight: 800, color: '#0f766e' }}>{modalRecord.mrdNo || '-'}</td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Gender</td>
                      <td>{modalRecord.gender || '-'}</td>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Informant</td>
                      <td>{modalRecord.informant || '-'}</td>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Time</td>
                      <td>{modalRecord.time ? `${modalRecord.time} ${modalRecord.timePeriod}` : '10:00 AM'}</td>
                    </tr>
                  </tbody>
                </Table>

                {/* Presenting Complaints & Clinical History Section */}
                <Table size="sm" borderAxis="all" sx={{ mb: 2, '& td, & th': { p: 1, fontSize: '0.825rem' } }}>
                  <tbody>
                    <tr>
                      <td style={{ fontWeight: 'bold', width: '25%', backgroundColor: '#f8fafc' }}>Presenting Complaints</td>
                      <td>
                        <Typography level="body-xs" sx={{ fontWeight: 700, color: '#0f172a' }}>
                          {modalRecord.presentingComplaints || 'No specific complaints reported.'}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, mt: 0.5, fontSize: '11px' }}>
                          <span>[{modalRecord.inattention ? '✓' : '  '}] Inattention</span>
                          <span>[{modalRecord.speechRegression ? '✓' : '  '}] Speech regression</span>
                          <span>[{modalRecord.screenTime ? '✓' : '  '}] h/o Screentime</span>
                        </Box>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Family History</td>
                      <td>{modalRecord.familyHistory || 'Normal'}</td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Birth History</td>
                      <td>{modalRecord.birthHistory || 'Normal'}</td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Medical History</td>
                      <td>{modalRecord.medicalHistory || 'Normal'}</td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Developmental History</td>
                      <td>{modalRecord.developmentalHistory || 'Normal'}</td>
                    </tr>
                  </tbody>
                </Table>

                {/* Side-by-side Matrix: Developmental Scales & Growth Metrics */}
                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  <Grid xs={12} md={7}>
                    <Typography level="title-xs" sx={{ fontWeight: 800, mb: 0.5, textTransform: 'uppercase', color: '#0f766e' }}>
                      Developmental Assessment Scales
                    </Typography>
                    <Table size="sm" borderAxis="all" sx={{ '& td, & th': { p: 0.8, fontSize: '0.8rem' } }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f1f5f9' }}>
                          <th style={{ width: '25%' }}>Scale</th>
                          <th style={{ width: '35%' }}>Grading / Result</th>
                          <th>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { key: 'tdsc', name: 'TDSC', res: modalRecord.tdscResult, note: modalRecord.tdscNotes },
                          { key: 'lest', name: 'LEST', res: modalRecord.lestResult, note: modalRecord.lestNotes },
                          { key: 'ddst', name: 'DDST', res: modalRecord.ddstResult, note: modalRecord.ddstNotes },
                          { key: 'vsms', name: 'VSMS', res: modalRecord.vsmsResult, note: modalRecord.vsmsNotes },
                          { key: 'tabc', name: 'TABC', res: modalRecord.tabcResult, note: modalRecord.tabcNotes },
                          { key: 'mchat', name: 'M-CHAT', res: modalRecord.mchatResult, note: modalRecord.mchatNotes },
                          { key: 'others', name: 'OTHERS', res: modalRecord.othersResult, note: modalRecord.othersNotes }
                        ].map(s => (
                          <tr key={s.key}>
                            <td style={{ fontWeight: 'bold' }}>{s.name}</td>
                            <td style={{ fontWeight: 600 }}>{s.res || '-'}</td>
                            <td>{s.note || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Grid>

                  <Grid xs={12} md={5}>
                    <Typography level="title-xs" sx={{ fontWeight: 800, mb: 0.5, textTransform: 'uppercase', color: '#0f766e' }}>
                      Growth Metrics & CDC Grading
                    </Typography>
                    <Table size="sm" borderAxis="all" sx={{ '& td, & th': { p: 0.8, fontSize: '0.8rem' } }}>
                      <tbody>
                        <tr>
                          <td style={{ fontWeight: 'bold', width: '50%', backgroundColor: '#f8fafc' }}>Weight</td>
                          <td style={{ fontWeight: 700 }}>{modalRecord.weight ? `${modalRecord.weight} kg` : '-'}</td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Height / Length</td>
                          <td style={{ fontWeight: 700 }}>{modalRecord.heightLength ? `${modalRecord.heightLength} cm` : '-'}</td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Head Circumference</td>
                          <td style={{ fontWeight: 700 }}>{modalRecord.headCircumference ? `${modalRecord.headCircumference} cm` : '-'}</td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>CDC Grading</td>
                          <td style={{ fontWeight: 700 }}>{modalRecord.cdcGrading || '-'}</td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>At Angles</td>
                          <td style={{ fontWeight: 700 }}>{modalRecord.atAngles || '-'}</td>
                        </tr>
                      </tbody>
                    </Table>
                  </Grid>
                </Grid>

                {/* Clinical Summary & Remarks */}
                {modalRecord.comments && (
                  <Box sx={{ mb: 2, p: 1.5, border: '1px solid #cbd5e1', borderRadius: 'xs', bgcolor: '#f8fafc' }}>
                    <Typography level="body-xs" sx={{ fontWeight: 800, mb: 0.5, color: '#0f766e' }}>CLINICAL SUMMARY & ACTION PLAN:</Typography>
                    <Typography level="body-xs" sx={{ fontWeight: 600 }}>{modalRecord.comments}</Typography>
                  </Box>
                )}

                {/* Formal Examiner Signature Line */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', pt: 2, mt: 2, borderTop: '1px solid #e2e8f0' }}>
                  <Box>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Examiner Name:</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800, color: '#0f172a' }}>
                      {modalRecord.examinerName || 'Clinical Examiner'}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700 }}>Examiner Signature:</Typography>
                    <Typography level="title-sm" sx={{ fontWeight: 800, color: '#0f766e', fontStyle: 'italic', textDecoration: 'underline' }}>
                      {modalRecord.signature || 'Examiner Signature'}
                    </Typography>
                    {modalRecord.mainCreatedDate && (
                      <Typography level="body-xs" color="neutral" sx={{ fontSize: '11px', mt: 0.5 }}>
                        Recorded Date: {modalRecord.mainCreatedDate}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>

              {/* Modal Footer Actions */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                <Button size="sm" variant="outlined" color="neutral" onClick={handleCloseModal} startDecorator={<Close />}>
                  Close
                </Button>
                <Button size="sm" variant="solid" color="primary" startDecorator={<Print />} onClick={() => window.print()}>
                  Print Assessment Document
                </Button>
              </Box>
            </Box>
          )}
        </ModalDialog>
      </Modal>
    </Card>
  );
}
