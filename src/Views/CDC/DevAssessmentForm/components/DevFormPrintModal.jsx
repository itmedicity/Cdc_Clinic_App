import React from 'react';
import {
  Modal, ModalDialog, ModalClose, Box, Typography, Button, Avatar, Table, Grid
} from '@mui/joy';
import { Print, LocalHospital } from '@mui/icons-material';

export default function DevFormPrintModal({
  isPreviewOpen = false,
  setIsPreviewOpen,
  selectedHistoryForm,
  form
}) {
  const data = selectedHistoryForm || form || {};

  return (
    <Modal open={isPreviewOpen} onClose={() => setIsPreviewOpen && setIsPreviewOpen(false)}>
      <ModalDialog layout="center" sx={{ maxWidth: 840, width: '95%', maxHeight: '90vh', overflowY: 'auto', borderRadius: 'xl', p: 3 }}>
        <ModalClose />

        {/* Action Header */}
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

        {/* Actual Printable Content Container */}
        <Box id="printable-assessment-document" sx={{ bgcolor: '#ffffff', color: '#0f172a', p: 3, border: '1px solid #cbd5e1', borderRadius: 'md' }}>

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

          {/* Patient Demographics Table Header */}
          <Table size="sm" borderAxis="all" sx={{ mb: 2, '& td, & th': { p: 1, fontSize: '0.85rem' } }}>
            <tbody>
              <tr>
                <td style={{ fontWeight: 'bold', width: '12%', backgroundColor: '#f8fafc' }}>Name</td>
                <td style={{ width: '38%', fontWeight: 700 }}>{data.name || '-'}</td>
                <td style={{ fontWeight: 'bold', width: '12%', backgroundColor: '#f8fafc' }}>EDD</td>
                <td style={{ width: '15%' }}>{data.edd || '-'}</td>
                <td style={{ fontWeight: 'bold', width: '10%', backgroundColor: '#f8fafc' }}>Date</td>
                <td style={{ width: '13%' }}>{data.date || '-'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>DOB</td>
                <td>{data.dob || '-'}</td>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Age</td>
                <td>{data.ageYears || 0} yr {data.ageMonths || 0} mth</td>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>MRD No.</td>
                <td style={{ fontWeight: 700 }}>{data.mrdNo || '-'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Gender</td>
                <td>{data.gender || '-'}</td>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Informant</td>
                <td>{data.informant || '-'}</td>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Time</td>
                <td>{data.time ? `${data.time} ${data.timePeriod}` : '-'}</td>
              </tr>
            </tbody>
          </Table>

          {/* Presenting Complaints & History Section */}
          <Table size="sm" borderAxis="all" sx={{ mb: 2, '& td, & th': { p: 1, fontSize: '0.825rem' } }}>
            <tbody>
              <tr>
                <td style={{ fontWeight: 'bold', width: '25%', backgroundColor: '#f8fafc' }}>Presenting Complaints</td>
                <td>
                  <Typography level="body-xs" sx={{ fontWeight: 700 }}>
                    {data.presentingComplaints || '-'}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                    <span>[{data.inattention ? '✓' : '  '}] Inattention</span>
                    <span>[{data.speechRegression ? '✓' : '  '}] Speech regression</span>
                    <span>[{data.screenTime ? '✓' : '  '}] h/o Screentime</span>
                  </Box>
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Family History</td>
                <td>{data.familyHistory || '-'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Birth History</td>
                <td>{data.birthHistory || '-'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Medical History</td>
                <td>{data.medicalHistory || '-'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Developmental History</td>
                <td>{data.developmentalHistory || '-'}</td>
              </tr>
            </tbody>
          </Table>

          {/* Matrix: Developmental Assessment & Growth Assessment Side-by-side */}
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid xs={12} md={7}>
              <Typography level="title-xs" sx={{ fontWeight: 800, mb: 0.5, textTransform: 'uppercase', color: '#0f766e' }}>
                Developmental Assessment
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
                    { key: 'tdsc', name: 'TDSC' },
                    { key: 'lest', name: 'LEST' },
                    { key: 'ddst', name: 'DDST' },
                    { key: 'vsms', name: 'VSMS' },
                    { key: 'tabc', name: 'TABC' },
                    { key: 'mchat', name: 'M-CHAT' }
                  ].map(s => (
                    <tr key={s.key}>
                      <td style={{ fontWeight: 'bold' }}>{s.name}</td>
                      <td>{data[`${s.key}Result`] || '-'}</td>
                      <td>{data[`${s.key}Notes`] || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Grid>

            <Grid xs={12} md={5}>
              <Typography level="title-xs" sx={{ fontWeight: 800, mb: 0.5, textTransform: 'uppercase', color: '#0f766e' }}>
                Growth Assessment
              </Typography>
              <Table size="sm" borderAxis="all" sx={{ '& td, & th': { p: 0.8, fontSize: '0.8rem' } }}>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 'bold', width: '50%', backgroundColor: '#f8fafc' }}>Weight</td>
                    <td>{data.weight ? `${data.weight} kg` : '-'}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Height / Length</td>
                    <td>{data.heightLength ? `${data.heightLength} cm` : '-'}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Head Circumference</td>
                    <td>{data.headCircumference ? `${data.headCircumference} cm` : '-'}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>CDC Grading</td>
                    <td>{data.cdcGrading || '-'}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>At Angles</td>
                    <td>{data.atAngles || '-'}</td>
                  </tr>
                </tbody>
              </Table>
            </Grid>
          </Grid>

          {/* Summary / Remarks */}
          {data.comments && (
            <Box sx={{ mb: 2, p: 1.5, border: '1px solid #cbd5e1', borderRadius: 'xs', bgcolor: '#f8fafc' }}>
              <Typography level="body-xs" sx={{ fontWeight: 800, mb: 0.5 }}>CLINICAL SUMMARY & ACTION PLAN:</Typography>
              <Typography level="body-xs">{data.comments}</Typography>
            </Box>
          )}

          {/* Signature Block */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 3, pt: 2, borderTop: '1px solid #cbd5e1' }}>
            <Box>
              <Typography level="body-xs" color="neutral">Date: {data.date || '-'}</Typography>
              <Typography level="body-xs" color="neutral">Time: {data.time ? `${data.time} ${data.timePeriod}` : '-'}</Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              {data.signature && (
                <Typography level="h4" className="signature-preview" sx={{ color: '#0f766e', mb: -0.5 }}>
                  {data.signature}
                </Typography>
              )}
              <Typography level="body-xs" sx={{ fontWeight: 800 }}>{data.examinerName || 'Examiner Physician'}</Typography>
              <Typography level="body-xs" color="neutral">Examiner Signature</Typography>
            </Box>
          </Box>

        </Box>
      </ModalDialog>
    </Modal>
  );
}
