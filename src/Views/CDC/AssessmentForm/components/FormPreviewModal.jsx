import React from 'react';
import { Modal, ModalDialog, ModalClose, Box, Typography, Button, Divider } from '@mui/joy';
import { Download, LocalHospital } from '@mui/icons-material';

export default function FormPreviewModal({
  isPreviewOpen = false,
  setIsPreviewOpen,
  form,
  selectedHistoryForm,
  setSelectedHistoryForm
}) {
  const rawForm = (selectedHistoryForm && (selectedHistoryForm.patientName || selectedHistoryForm.assessment_id || selectedHistoryForm.mrdNo))
    ? selectedHistoryForm
    : (form || {});

  const parseJsonObject = (val, fallback = {}) => {
    if (!val) return fallback;
    let parsed = val;
    if (typeof parsed === 'string') {
      try { parsed = JSON.parse(parsed); } catch (e) { return fallback; }
    }
    if (typeof parsed === 'string') {
      try { parsed = JSON.parse(parsed); } catch (e) { }
    }
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : fallback;
  };

  const currentMilestones = parseJsonObject(rawForm.milestones || rawForm.developmental_milestones_json, {
    grossMotor: rawForm.gross_motor_age || 'Normal',
    fineMotor: rawForm.fine_motor_age || 'Normal',
    language: rawForm.language_expressive_age || 'Normal',
    personalSocial: rawForm.personal_social_age || 'Normal'
  });

  const currentAssessments = parseJsonObject(rawForm.assessments || rawForm.assessments_json, {});

  const currentForm = {
    ...rawForm,
    milestones: currentMilestones,
    assessments: currentAssessments
  };

  const handleCloseModal = () => {
    if (setIsPreviewOpen) setIsPreviewOpen(false);
    if (setSelectedHistoryForm) setSelectedHistoryForm(null);
  };

  return (
    <Modal open={isPreviewOpen} onClose={handleCloseModal}>
      <ModalDialog
        sx={{
          maxWidth: '90vw',
          width: 820,
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 'lg',
          p: 4
        }}
      >
        <ModalClose />

        <Box className="no-print" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography level="h4" sx={{ fontWeight: 700 }}>
            Form Verification & Print Preview
          </Typography>
          <Button
            size="sm"
            variant="solid"
            color="primary"
            startDecorator={<Download />}
            onClick={() => {
              window.print();
            }}
            sx={{ borderRadius: 'md' }}
          >
            Print / Save PDF
          </Button>
        </Box>

        <Divider className="no-print" sx={{ mb: 3 }} />

        <Box
          id="clinical-printable-preview"
          className="clinical-report-container"
        >
          {/* Header Letterhead */}
          <Box className="report-header-letterhead">
            <Box className="report-header-left">
              <LocalHospital className="report-logo-icon" sx={{ fontSize: 36 }} />
              <Box>
                <h1 className="report-hospital-title">
                  TRAVANCORE MEDICAL COLLEGE HOSPITAL
                </h1>
                <p className="report-hospital-subtitle">
                  A Unit of Quilon Medical Trust — Child Development Centre (CDC)
                </p>
              </Box>
            </Box>

          </Box>

          <Box className="report-title-section">
            <h2 className="report-title-main">
              OUTPATIENT INITIAL ASSESSMENT FORM
            </h2>
            <p className="report-title-sub">
              DEVELOPMENTAL PAEDIATRICS
            </p>
          </Box>

          {/* Demographics Grid table */}
          <table className="report-table">
            <tbody>
              <tr>
                <td className="label">Name:</td>
                <td className="value">{currentForm.patientName || currentForm.ptc_ptname || currentForm.name || '---'}</td>
                <td className="label">MRD No:</td>
                <td className="value">{currentForm.mrdNo || currentForm.pt_no || '---'}</td>
              </tr>
              <tr>
                <td className="label">DOB:</td>
                <td className="value">{currentForm.dob || (currentForm.ptd_dob ? new Date(currentForm.ptd_dob).toISOString().split('T')[0] : '') || '---'}</td>
                <td className="label">EDD:</td>
                <td className="value">{currentForm.edd || (currentForm.ptd_edd ? new Date(currentForm.ptd_edd).toISOString().split('T')[0] : '') || '---'}</td>
              </tr>
              <tr>
                <td className="label">Age:</td>
                <td className="value">
                  {currentForm.ageYears || currentForm.ptn_yearage !== undefined ? `${currentForm.ageYears || currentForm.ptn_yearage || 0}y ` : ''}
                  {currentForm.ageMonths || currentForm.ptn_monthage !== undefined ? `${currentForm.ageMonths || currentForm.ptn_monthage || 0}m` : (currentForm.age || '---')}
                </td>
                <td className="label">Date:</td>
                <td className="value">{currentForm.date || (currentForm.assessment_date ? new Date(currentForm.assessment_date).toISOString().split('T')[0] : '') || '---'}</td>
              </tr>
              <tr>
                <td className="label">Gender:</td>
                <td className="value">
                  {currentForm.gender === 'M' || currentForm.ptc_sex === 'M' ? 'Male (M)' :
                    currentForm.gender === 'F' || currentForm.ptc_sex === 'F' ? 'Female (F)' :
                      (currentForm.gender || currentForm.ptc_sex || '---')}
                </td>
                <td className="label">Referred By:</td>
                <td className="value">{currentForm.referredBy || currentForm.referred_by || '---'}</td>
              </tr>
              <tr>
                <td className="label">Informant:</td>
                <td className="value" colSpan={3}>{currentForm.informant || '---'}</td>
              </tr>
            </tbody>
          </table>

          {/* Complaints */}
          <Box className="report-section-card print-avoid-break">
            <h3 className="report-section-title">Complaints:</h3>
            <p style={{ margin: 0, fontStyle: 'italic', fontSize: '11.5px', color: '#0f172a' }}>
              {currentForm.complaints || currentForm.chief_complaints || 'None reported.'}
            </p>
          </Box>

          {/* Birth History */}
          <Box className="report-section-card print-avoid-break">
            <h3 className="report-section-title">Birth History:</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', fontSize: '11px' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '6px 4px', width: '33%' }}><strong>Birth Weight:</strong> {currentForm.birthWeight || '---'} kg</td>
                  <td style={{ padding: '6px 4px', width: '33%' }}><strong>Birth Order:</strong> {currentForm.birthOrder || '---'}</td>
                  <td style={{ padding: '6px 4px', width: '33%' }}>
                    <strong>Antenatal:</strong> {typeof currentForm.antenatal === 'string' ? (currentForm.antenatal || 'Normal') : (currentForm.antenatal?.join(', ') || 'Normal')}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '6px 4px' }} colSpan={2}>
                    <strong>Natal Delivery:</strong> {typeof currentForm.natal === 'string' ? (currentForm.natal || 'Normal') : (currentForm.natal?.join(', ') || 'Normal')}
                  </td>
                  <td style={{ padding: '6px 4px' }}>
                    <strong>Postnatal:</strong> {typeof currentForm.postnatal === 'string' ? (currentForm.postnatal || 'Normal') : (currentForm.postnatal?.join(', ') || 'Normal')}
                  </td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Medical History */}
          {currentForm.pastHistory && (
            <Box className="report-section-card print-avoid-break">
              <h3 className="report-section-title">Past Medical History:</h3>
              <p style={{ margin: 0, fontSize: '11.5px', color: '#0f172a' }}>
                {currentForm.pastHistory}
              </p>
            </Box>
          )}

          {/* Developmental Milestones */}
          <Box className="report-section-card print-avoid-break">
            <h3 className="report-section-title">Developmental History:</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', fontSize: '11px' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '6px 4px' }}><strong>Gross Motor:</strong> {currentForm.milestones?.grossMotor || 'Normal'}</td>
                  <td style={{ padding: '6px 4px' }}><strong>Fine Motor:</strong> {currentForm.milestones?.fineMotor || 'Normal'}</td>
                  <td style={{ padding: '6px 4px' }}><strong>Language:</strong> {currentForm.milestones?.language || 'Normal'}</td>
                  <td style={{ padding: '6px 4px' }}><strong>Personal-Social:</strong> {currentForm.milestones?.personalSocial || 'Normal'}</td>
                </tr>
              </tbody>
            </table>
            {currentForm.developmentHistory && (
              <div className="report-section-notes" style={{ marginBottom: '4px' }}>
                <strong>Development History:</strong> {currentForm.developmentHistory}
              </div>
            )}
          </Box>

          {/* Anthropometry & Family History */}
          <Box className="report-section-card print-avoid-break">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
              <tbody>
                <tr>
                  <td style={{ width: '50%', verticalAlign: 'top', paddingRight: '12px' }}>
                    <h3 className="report-section-title" style={{ borderLeftColor: '#0891b2' }}>Anthropometry:</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' }}>
                      <div><strong>Weight:</strong> {currentForm.weightKg || '---'} kg</div>
                      <div><strong>Height/Length:</strong> {currentForm.heightCm || '---'} cm</div>
                      <div><strong>Head Circumference:</strong> {currentForm.hcCm || '---'} cm</div>
                    </div>
                  </td>
                  <td style={{ width: '50%', verticalAlign: 'top', borderLeft: '1px solid #cbd5e1', paddingLeft: '16px' }}>
                    <h3 className="report-section-title" style={{ borderLeftColor: '#0891b2' }}>Family History (O/E):</h3>
                    <p style={{ margin: '6px 0 0 0', color: '#0f172a' }}>
                      {currentForm.familyHistory || 'None reported.'}
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Assessments Matrix */}
          <Box className="report-section-card print-avoid-break">
            <h3 className="report-section-title">Developmental Assessments (CDC Grading):</h3>
            <table className="assessment-table">
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>Sn. Scale</th>
                  <th style={{ width: '30%' }}>CDC Grading</th>
                  <th style={{ width: '40%' }}>Head Control / Sitting / Standing Notes</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(currentForm.assessments || {})
                  .filter(([k, v]) => v.active)
                  .map(([key, value], index) => (
                    <tr key={key}>
                      <td style={{ fontWeight: 600 }}>{index + 1}. {key.toUpperCase()}</td>
                      <td>{value.grading || 'Completed'}</td>
                      <td>
                        {value.headControl ? `Head: ${value.headControl} ` : ''}
                        {value.sitting ? `| Sit: ${value.sitting} ` : ''}
                        {value.standing ? `| Stand: ${value.standing}` : ''}
                        {(!value.headControl && !value.sitting && !value.standing) && '---'}
                      </td>
                    </tr>
                  ))}
                {Object.entries(currentForm.assessments || {}).filter(([k, v]) => v.active).length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', fontStyle: 'italic', color: '#64748b', padding: '12px' }}>
                      No CDC scale assessments administered.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {currentForm.otherAssessmentsNotes && (
              <div className="report-section-notes" style={{ marginTop: '8px' }}>
                <strong>Other Assessment Notes:</strong> {currentForm.otherAssessmentsNotes}
              </div>
            )}
          </Box>

          {/* Treatment plan & comments */}
          <Box className="report-section-card print-avoid-break">
            <h3 className="report-section-title">Clinical Assessment & Intervention Plan</h3>
            <div className="report-plan-grid" style={{ fontSize: '11.5px' }}>
              <div className="report-plan-row">
                <div className="report-plan-column">
                  <strong>Impressions:</strong>
                  <p style={{ margin: '4px 0 0 0', color: '#0f172a', whitespace: 'pre-wrap' }}>
                    {typeof currentForm.impressions === 'string'
                      ? (currentForm.impressions || 'Routine development')
                      : (currentForm.impressions?.join(', ') || 'Routine development')}
                  </p>
                </div>
                <div className="report-plan-column-border">
                  <strong>Treatment Plan:</strong>
                  <p style={{ margin: '4px 0 0 0', color: '#0f172a', whitespace: 'pre-wrap' }}>
                    {typeof currentForm.treatmentPlan === 'string'
                      ? (currentForm.treatmentPlan || 'No interventions required')
                      : (currentForm.treatmentPlan?.join(', ') || 'No interventions required')}
                  </p>
                </div>
              </div>
              <div className="report-plan-row">
                <div className="report-plan-column">
                  <strong>Follow-up Advice:</strong>
                  <p style={{ margin: '4px 0 0 0', color: '#0f172a' }}>
                    {currentForm.followUp || currentForm.followUpDate || 'PRN (As Needed)'}
                  </p>
                </div>
              </div>
              <div className="report-plan-fullwidth">
                <strong>Clinical Comments & Remarks:</strong>
                <p style={{ margin: '4px 0 0 0', color: '#0f172a', fontStyle: 'italic' }}>
                  {currentForm.comments || 'None.'}
                </p>
              </div>
            </div>
          </Box>

          {/* Signature Area */}
          <Box className="report-signature-container print-avoid-break">
            <Box className="report-signature-box">
              <span className="report-signature-line-label">Examiner:</span>
              <div style={{ margin: '4px 0 2px 0', fontWeight: 600, color: '#0f172a' }}>
                {currentForm.examinerName || '______________________'}
              </div>
              <div style={{ fontSize: '10.5px', color: '#64748b' }}>
                Travancore Medical College Hospital
              </div>
            </Box>
            <Box className="report-signature-box" style={{ textAlign: 'right' }}>
              <span className="report-signature-line-label">Signature:</span>
              <div style={{ marginTop: '8px' }}>
                <span className="report-signature-sign">
                  {currentForm.examinerSignature || '                    '}
                </span>
              </div>
            </Box>
          </Box>
        </Box>

        <Box className="no-print" sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 3 }}>
          <Button variant="outlined" color="neutral" onClick={() => setIsPreviewOpen && setIsPreviewOpen(false)} sx={{ borderRadius: 'md' }}>
            Close Preview
          </Button>
        </Box>

      </ModalDialog>
    </Modal>
  );
}
