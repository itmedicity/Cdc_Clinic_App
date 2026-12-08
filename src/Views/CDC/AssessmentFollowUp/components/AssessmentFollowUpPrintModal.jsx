import React, { useState, useMemo } from 'react';
import {
  Modal, ModalDialog, ModalClose, Box, Typography, Button, Avatar, Table, Chip, Select, Option
} from '@mui/joy';
import { Print, LocalHospital, ViewColumn, FilterList } from '@mui/icons-material';

export default function AssessmentFollowUpPrintModal({
  open = false,
  onClose,
  formData
}) {
  const data = formData || {};
  const visits = data.visits || [];

  // Filter mode for large visit counts: 'all' | 'latest' | 'chunk_0' | 'chunk_1' ...
  const [printMode, setPrintMode] = useState('all');

  const CHUNK_SIZE = 6;

  // Split visits into chunks of max 6 columns per table block to prevent horizontal congestion
  const allChunks = useMemo(() => {
    if (!visits || visits.length === 0) {
      return [{
        startIndex: 0,
        endIndex: 6,
        columns: Array.from({ length: 6 }, () => ({}))
      }];
    }

    const chunks = [];
    for (let i = 0; i < visits.length; i += CHUNK_SIZE) {
      const chunkVisits = visits.slice(i, i + CHUNK_SIZE);
      const padded = [...chunkVisits];
      while (padded.length < CHUNK_SIZE) {
        padded.push({});
      }
      chunks.push({
        startIndex: i,
        endIndex: i + chunkVisits.length,
        columns: padded
      });
    }
    return chunks;
  }, [visits]);

  // Determine active chunks to render based on selected printMode
  const activeChunks = useMemo(() => {
    if (printMode === 'latest') {
      const lastChunk = allChunks[allChunks.length - 1];
      return lastChunk ? [lastChunk] : allChunks;
    } else if (printMode.startsWith('chunk_')) {
      const idx = parseInt(printMode.replace('chunk_', ''), 10);
      return allChunks[idx] ? [allChunks[idx]] : allChunks;
    }
    return allChunks;
  }, [allChunks, printMode]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalDialog
        layout="center"
        sx={{
          maxWidth: 1020,
          width: '98%',
          maxHeight: '94vh',
          overflowY: 'auto',
          borderRadius: 'xl',
          p: 3
        }}
      >
        <ModalClose />

        {/* Modal Header & Options */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Print color="primary" />
            <Box>
              <Typography level="title-md" sx={{ fontWeight: 800 }}>
                Developmental Assessment Follow-Up Form — Official Printable Preview
              </Typography>
              <Typography level="body-xs" color="neutral">
                {visits.length} Total Visits Recorded | Paginated in 6-Column Blocks for Clean Printing
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            {visits.length > 6 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography level="body-xs" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FilterList fontSize="small" /> View Mode:
                </Typography>
                <Select
                  size="sm"
                  value={printMode}
                  onChange={(_, val) => setPrintMode(val || 'all')}
                  sx={{ minWidth: 200, borderRadius: 'md', fontWeight: 600 }}
                >
                  <Option value="all">All Visits (Paginated Multi-Page)</Option>
                  <Option value="latest">Latest 6 Visits Only</Option>
                  {allChunks.map((c, idx) => (
                    <Option key={idx} value={`chunk_${idx}`}>
                      Visits {c.startIndex + 1} – {c.endIndex} (Page {idx + 1})
                    </Option>
                  ))}
                </Select>
              </Box>
            )}

            <Button
              variant="solid"
              color="primary"
              startDecorator={<Print />}
              onClick={handlePrint}
              sx={{ fontWeight: 800, borderRadius: 'lg', px: 2.5 }}
            >
              Print Form (A4)
            </Button>
          </Box>
        </Box>

        {/* Printable Document Area */}
        <Box
          id="printable-followup-document"
          sx={{
            bgcolor: '#ffffff',
            color: '#0f172a',
            p: 3,
            border: '1px solid #cbd5e1',
            borderRadius: 'md',
            fontFamily: 'Inter, Arial, sans-serif'
          }}
        >
          {/* TMCH Hospital Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f172a', pb: 1.5, mb: 1.5 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Avatar variant="solid" color="primary" sx={{ width: 44, height: 44, bgcolor: '#0f766e' }}>
                <LocalHospital sx={{ fontSize: 28 }} />
              </Avatar>
              <Box>
                <Typography level="title-md" sx={{ fontWeight: 900, color: '#0f766e', letterSpacing: '0.3px', lineHeight: 1.2 }}>
                  TRAVANCORE MEDICAL COLLEGE HOSPITAL
                </Typography>
                <Typography level="body-xs" sx={{ fontWeight: 700, color: '#475569' }}>
                  A Unit of Quilon Medical Trust | Child Development Centre (CDC)
                </Typography>
              </Box>
            </Box>

            <Box sx={{ textAlign: 'right' }}>
              <Typography level="body-xs" sx={{ fontWeight: 800, fontStyle: 'italic', color: '#64748b' }}>
                Newborn follow-up
              </Typography>
              <Typography level="title-sm" sx={{ fontWeight: 900, color: '#0f172a', letterSpacing: '0.4px' }}>
                DEVELOPMENTAL ASSESSMENTS FOLLOW UP FORM
              </Typography>
            </Box>
          </Box>

          {/* Top Patient Details Grid Table */}
          <Table
            size="sm"
            borderAxis="all"
            sx={{
              mb: 1.5,
              '& td, & th': { p: 0.75, fontSize: '0.78rem', borderColor: '#334155' }
            }}
          >
            <tbody>
              <tr>
                <td style={{ fontWeight: 'bold', width: '10%', backgroundColor: '#f1f5f9' }}>Name</td>
                <td style={{ width: '30%', fontWeight: 700 }}>{data.name || '-'}</td>
                <td style={{ fontWeight: 'bold', width: '10%', backgroundColor: '#f1f5f9' }}>EDD</td>
                <td style={{ width: '20%' }}>{data.edd || 'DD / MM / YYYY'}</td>
                <td style={{ fontWeight: 'bold', width: '10%', backgroundColor: '#f1f5f9' }}>Date</td>
                <td style={{ width: '20%' }}>{data.date || 'DD / MM / YYYY'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f1f5f9' }}>DOB</td>
                <td>{data.dob || 'DD / MM / YYYY'}</td>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f1f5f9' }}>Age</td>
                <td>{data.ageYears ? `${data.ageYears} yrs ${data.ageMonths || 0} mos` : (data.ageMonths ? `${data.ageMonths} mos` : '-')}</td>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f1f5f9' }}>MRD No.</td>
                <td style={{ fontWeight: 700 }}>{data.mrdNo || '-'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f1f5f9' }}>Gender</td>
                <td>
                  {data.gender === 'Male' ? '[✓] Male   [ ] Female' : (data.gender === 'Female' ? '[ ] Male   [✓] Female' : '[ ] Male   [ ] Female')}
                </td>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f1f5f9' }}>Informant</td>
                <td colSpan={3}>{data.informant || '-'}</td>
              </tr>
            </tbody>
          </Table>

          {/* Birth & Gestational Details Block */}
          <Table
            size="sm"
            borderAxis="all"
            sx={{
              mb: 2,
              '& td, & th': { p: 0.75, fontSize: '0.78rem', borderColor: '#334155' }
            }}
          >
            <tbody>
              <tr>
                <td style={{ fontWeight: 'bold', width: '15%', backgroundColor: '#f1f5f9' }}>Birth Weight</td>
                <td style={{ width: '35%' }}>{data.birthWeight ? `${data.birthWeight} kg` : '____ kg'}</td>
                <td style={{ fontWeight: 'bold', width: '15%', backgroundColor: '#f1f5f9' }}>Birth HC</td>
                <td style={{ width: '35%' }}>{data.birthHc ? `${data.birthHc} cm` : '____ cm'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', backgroundColor: '#f1f5f9' }}>Gestational Age</td>
                <td colSpan={3}>
                  {data.gestationalAge === 'Preterm' ? '[✓] Preterm   [ ] Late Preterm   [ ] Term' :
                    data.gestationalAge === 'Late Preterm' ? '[ ] Preterm   [✓] Late Preterm   [ ] Term' :
                      data.gestationalAge === 'Term' ? '[ ] Preterm   [ ] Late Preterm   [✓] Term' :
                        '[ ] Preterm   [ ] Late Preterm   [ ] Term'}
                </td>
              </tr>
            </tbody>
          </Table>

          {/* Paginated / Chunked Matrix Block Container */}
          {activeChunks.map((chunk, chunkIdx) => (
            <Box
              key={chunkIdx}
              sx={{
                mb: chunkIdx < activeChunks.length - 1 ? 3.5 : 2,
                pageBreakInside: 'avoid',
                breakInside: 'avoid',
                pageBreakAfter: chunkIdx < activeChunks.length - 1 ? 'always' : 'auto'
              }}
            >
              {allChunks.length > 1 && (
                <Box
                  sx={{
                    bgcolor: '#f1f5f9',
                    p: 1,
                    px: 1.5,
                    mb: 1,
                    borderRadius: 'sm',
                    border: '1px solid #cbd5e1',
                    display: 'flex',
                    justify: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <Typography level="body-xs" sx={{ fontWeight: 800, color: '#1e293b' }}>
                    FOLLOW-UP VISIT MATRIX: Visits {chunk.startIndex + 1} to {chunk.endIndex} of {visits.length}
                  </Typography>
                  <Chip size="sm" variant="soft" color="primary" sx={{ fontWeight: 700 }}>
                    Block {chunkIdx + 1} of {activeChunks.length}
                  </Chip>
                </Box>
              )}

              <Table
                size="sm"
                borderAxis="all"
                sx={{
                  '& td, & th': { p: 0.65, fontSize: '0.75rem', borderColor: '#334155', lineHeight: 1.25 }
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: '#e2e8f0' }}>
                    <th style={{ width: '22%', fontWeight: 'bold', textAlign: 'left' }}>Parameter / Date</th>
                    {chunk.columns.map((col, idx) => (
                      <th key={idx} style={{ width: '13%', textAlign: 'center', fontWeight: 'bold' }}>
                        {col.date ? col.date : (chunk.startIndex + idx < visits.length ? `Visit ${chunk.startIndex + idx + 1}` : '-')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Row: Date */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Date</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center', fontWeight: 600 }}>{col.date || '-'}</td>)}
                  </tr>

                  {/* Row: Corrected age */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Corrected age (mos.)</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.correctedAgeMos || '-'}</td>)}
                  </tr>

                  {/* Row: Weight */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Weight (kg)</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.weightKg || '-'}</td>)}
                  </tr>

                  {/* Row: Head Circumference */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Head Circumference (cm)</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.headCircumferenceCm || '-'}</td>)}
                  </tr>

                  {/* Row: Length */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Length (cm)</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.lengthCm || '-'}</td>)}
                  </tr>

                  {/* Row: Head Control.GR */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Head Control.GR</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.headControlGr || '-'}</td>)}
                  </tr>

                  {/* Row: Sitting Gr. */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Sitting Gr.</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.sittingGr || '-'}</td>)}
                  </tr>

                  {/* Row: Standing Gr. */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Standing Gr.</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.standingGr || '-'}</td>)}
                  </tr>

                  {/* Row: TDSC */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>TDSC</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center', fontWeight: 600 }}>{col.tdsc || '-'}</td>)}
                  </tr>

                  {/* Group: At Angles Header */}
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    <td colSpan={7} style={{ fontWeight: 'bold', fontSize: '0.76rem', color: '#0f172a' }}>
                      At Angles (Tone & Flexibility Assessment)
                    </td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>Add (Adductor Angle)</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.addAngle || '-'}</td>)}
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>Heel to ear</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.heelToEar || '-'}</td>)}
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>POP (Popliteal Angle)</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.popAngle || '-'}</td>)}
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>Dorsiflexion</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.dorsiflexion || '-'}</td>)}
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>Scarf sign</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.scarfSign || '-'}</td>)}
                  </tr>

                  {/* Group: DDST Header */}
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    <td colSpan={7} style={{ fontWeight: 'bold', fontSize: '0.76rem', color: '#0f172a' }}>
                      DDST (Denver Developmental Screening Test Domains)
                    </td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>Personal Social</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.personalSocial || '-'}</td>)}
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>Fine motor</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.fineMotor || '-'}</td>)}
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>Language</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.language || '-'}</td>)}
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '16px', fontWeight: '600' }}>Gross Motor</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center' }}>{col.grossMotor || '-'}</td>)}
                  </tr>

                  {/* Row: Impression */}
                  <tr>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>Impression</td>
                    {chunk.columns.map((col, idx) => <td key={idx} style={{ textAlign: 'center', fontSize: '0.7rem' }}>{col.impression || '-'}</td>)}
                  </tr>
                </tbody>
              </Table>
            </Box>
          ))}

          {/* Footer Evaluator Sign-off & Document Codes */}
          <Table
            size="sm"
            borderAxis="all"
            sx={{
              mt: 2,
              '& td, & th': { p: 0.75, fontSize: '0.78rem', borderColor: '#334155' }
            }}
          >
            <tbody>
              <tr>
                <td style={{ fontWeight: 'bold', width: '18%', backgroundColor: '#f1f5f9' }}>Examiner / Clinician</td>
                <td style={{ width: '42%', fontWeight: 600 }}>{data.examinerName || '-'}</td>
                <td style={{ fontWeight: 'bold', width: '10%', backgroundColor: '#f1f5f9' }}>Date</td>
                <td style={{ width: '15%' }}>{data.date || new Date().toISOString().split('T')[0]}</td>
                <td style={{ fontWeight: 'bold', width: '7%', backgroundColor: '#f1f5f9' }}>Time</td>
                <td style={{ width: '8%' }}>{data.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
              </tr>
            </tbody>
          </Table>


        </Box>
      </ModalDialog>
    </Modal>
  );
}
