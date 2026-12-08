import React, { useState, useMemo } from 'react';
import {
  Modal, ModalDialog, ModalClose, Box, Typography, Button, Chip,
  Card, Table, Select, Option, IconButton
} from '@mui/joy';
import {
  History, Person, CalendarMonth, Timeline,
  ZoomIn, ZoomOut, RestartAlt, Edit, Download,
  Fullscreen, FullscreenExit
} from '@mui/icons-material';
import TdscPdfDocument from '../TdscPdfDocument';
import { TDSC_27_GRAPH_ITEMS, TDSC_3_6_GRAPH_ITEMS, SCORE_NUMERIC_TO_TEXT, VISIT_COLORS } from '../utils/scaleConstants';
import { exportAndDownloadPdf } from '../../utils/pdfExportUtils';

const TDSC_DEFAULT_ITEMS = [
  ...TDSC_27_GRAPH_ITEMS.map((item) => ({
    ...item,
    quest_submodslno: 601,
    submoduleName: '0-3 Years'
  })),
  ...TDSC_3_6_GRAPH_ITEMS.map((item) => ({
    ...item,
    quest_submodslno: 602,
    submoduleName: '3-6 Years'
  }))
];

export default function TdscHistoryModal({
  open,
  onClose,
  patientMrd = '',
  patientName = '',
  allTdscAssessments = [],
  tdscItems = [],
  submoduleList = [],
  onLoadVisitToForm = null
}) {
  const [selectedMrd, setSelectedMrd] = useState('');
  const [selectedVisitId, setSelectedVisitId] = useState('ALL'); // Default to 'ALL' to initially show whole version graph
  const [selectedSubmoduleKey, setSelectedSubmoduleKey] = useState('');
  const [zoomScale, setZoomScale] = useState(1);
  const [isFullscreenGraph, setIsFullscreenGraph] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Group all TDSC assessments by patient (MRD / Name)
  const patientVisitGroups = useMemo(() => {
    const map = new Map();

    (allTdscAssessments || []).forEach(r => {
      const mrd = (r.mrd_no || r.pt_no || 'MRD-UNKNOWN').toString().trim();
      const name = r.ptc_ptname || `Patient (${mrd})`;

      const itemScoresMap = {};
      const delayReasonsMap = {};
      if (Array.isArray(r.details) && r.details.length > 0) {
        r.details.forEach(dt => {
          const scoreText = SCORE_NUMERIC_TO_TEXT[dt.scores];
          if (scoreText) itemScoresMap[dt.quest_slno] = scoreText;
          if (dt.delay_reason || dt.remarks) {
            delayReasonsMap[dt.quest_slno] = dt.delay_reason || dt.remarks;
          }
        });
      }

      const visitObj = {
        id: `tdsc_visit_${r.tdsc_id}`,
        tdsc_id: r.tdsc_id,
        name: name,
        mrdNo: mrd,
        dob: r.ptd_dob ? new Date(r.ptd_dob).toISOString().split('T')[0] : '',
        edd: r.edd ? new Date(r.edd).toISOString().split('T')[0] : '',
        date: r.assessment_date ? new Date(r.assessment_date).toISOString().split('T')[0] : (r.created_date ? new Date(r.created_date).toISOString().split('T')[0] : ''),
        ageMonths: r.age_in_months || 0,
        gender: r.ptc_sex || '',
        quest_submodslno: r.quest_submodslno || 601,
        scores: itemScoresMap,
        delayReasons: delayReasonsMap,
        totalScore: r.scores || 0,
        details: r.details || [],
        testResult: r.tdsc_result || 'Normal Development',
        remarks: r.remarks || '',
        examinerName: r.assessed_by || '',
        signature: r.examiner_signature || '',
        assignment_id: r.assignment_id
      };

      if (!map.has(mrd)) {
        map.set(mrd, {
          mrdNo: mrd,
          name: name,
          visits: []
        });
      }
      map.get(mrd).visits.push(visitObj);
    });

    // Sort visits by date ascending
    map.forEach(group => {
      group.visits.sort((a, b) => new Date(a.date) - new Date(b.date));
    });

    return map;
  }, [allTdscAssessments]);

  // List of unique patients for selection dropdown
  const patientList = useMemo(() => {
    return Array.from(patientVisitGroups.values());
  }, [patientVisitGroups]);

  // Determine active MRD (prop or user selected)
  const activeMrd = useMemo(() => {
    if (selectedMrd) return selectedMrd;
    if (patientMrd && patientVisitGroups.has(patientMrd.toString().trim())) {
      return patientMrd.toString().trim();
    }
    return patientList[0]?.mrdNo || patientMrd || '';
  }, [selectedMrd, patientMrd, patientVisitGroups, patientList]);

  // Current Patient Visits
  const activePatientData = useMemo(() => {
    return patientVisitGroups.get(activeMrd.toString().trim()) || {
      mrdNo: activeMrd || patientMrd,
      name: patientName || 'Selected Patient',
      visits: []
    };
  }, [patientVisitGroups, activeMrd, patientMrd, patientName]);

  const activeVisits = activePatientData.visits;

  // Is Whole Version Graph Mode active (when selectedVisitId === 'ALL')
  const isAllVisitsMode = selectedVisitId === 'ALL' || !selectedVisitId;

  // Active Visit selected (or latest visit fallback)
  const activeVisitIndex = useMemo(() => {
    if (!isAllVisitsMode && selectedVisitId) {
      const idx = activeVisits.findIndex(v => String(v.id) === String(selectedVisitId));
      if (idx !== -1) return idx;
    }
    return activeVisits.length > 0 ? activeVisits.length - 1 : 0;
  }, [activeVisits, selectedVisitId, isAllVisitsMode]);

  const activeVisit = activeVisits[activeVisitIndex] || null;

  // Submodules config
  const subConfigList = useMemo(() => {
    if (submoduleList && submoduleList.length > 0) return submoduleList;
    return [
      { id: '0-3', slno: 601, name: '0-3 Years (1 to 36 Months)', isSub2: false, minMonth: 0, maxMonth: 36, ticks: Array.from({ length: 37 }, (_, i) => i) },
      { id: '3-6', slno: 602, name: '3-6 Years (36 to 72 Months)', isSub2: true, minMonth: 36, maxMonth: 72, ticks: Array.from({ length: 37 }, (_, i) => 36 + i) }
    ];
  }, [submoduleList]);

  const activeSubmoduleConfig = useMemo(() => {
    if (selectedSubmoduleKey) {
      const found = subConfigList.find(s => String(s.id) === String(selectedSubmoduleKey));
      if (found) return found;
    }
    return subConfigList[0];
  }, [subConfigList, selectedSubmoduleKey]);

  // Filter items for active submodule
  const masterItemsList = tdscItems && tdscItems.length > 0 ? tdscItems : TDSC_DEFAULT_ITEMS;

  const filteredItems = useMemo(() => {
    const activeSlno = activeSubmoduleConfig.slno;
    return masterItemsList.filter(item => {
      if (item.quest_submodslno && activeSlno) {
        return String(item.quest_submodslno) === String(activeSlno);
      }
      if (activeSubmoduleConfig.isSub2) {
        return item.start >= 36 || (item.submoduleName || '').includes('3-6');
      }
      return item.start < 36 || (item.submoduleName || '').includes('0-3');
    });
  }, [masterItemsList, activeSubmoduleConfig]);

  const reversedItems = useMemo(() => [...filteredItems].reverse(), [filteredItems]);

  const getAgePct = (m) => {
    const isSub2 = activeSubmoduleConfig.isSub2;
    if (isSub2) {
      const clamped = Math.min(Math.max(Number(m) || 36, 36), 72);
      return ((clamped - 36) / 36) * 100;
    }
    const clamped = Math.min(Math.max(Number(m) || 0, 0), 36);
    return (clamped / 36) * 100;
  };

  const getItemLeftPct = (item) => {
    const isSub2 = activeSubmoduleConfig.isSub2;
    if (isSub2) {
      return ((Math.max(item.start, 36) - 36) / 36) * 100;
    }
    return (Math.max(item.start, 0) / 36) * 100;
  };

  const getItemRightPct = (item) => {
    const isSub2 = activeSubmoduleConfig.isSub2;
    if (isSub2) {
      return ((Math.min(item.end, 72) - 36) / 36) * 100;
    }
    return (Math.min(item.end, 36) / 36) * 100;
  };

  const handleDownloadVisitPdf = async (visitToPrint) => {
    if (!visitToPrint) return;
    try {
      setIsGeneratingPdf(true);
      const scoresMap = visitToPrint.scores || {};
      const totalPassed = Object.values(scoresMap).filter(v => v === 'P').length;

      await exportAndDownloadPdf(
        <TdscPdfDocument
          demo={{
            name: visitToPrint.name,
            mrdNo: visitToPrint.mrdNo,
            dob: visitToPrint.dob,
            date: visitToPrint.date,
            ageMonths: visitToPrint.ageMonths,
            gender: visitToPrint.gender,
            informant: ''
          }}
          items={masterItemsList}
          scores={scoresMap}
          delayReasons={visitToPrint.delayReasons || {}}
          totalPassed={totalPassed}
          testResult={visitToPrint.testResult}
          remarks={visitToPrint.remarks}
          examinerName={visitToPrint.examinerName}
          signature={visitToPrint.signature}
        />,
        `TDSC_Visit_${(visitToPrint.name || 'Patient').replace(/\s+/g, '_')}_${visitToPrint.date}.pdf`,
        { successMessage: `TDSC visit PDF for ${visitToPrint.name || 'Patient'} downloaded.` }
      );
    } catch (err) {
      console.error("Failed to generate PDF for visit:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <>
      <Modal open={open} onClose={onClose} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: { xs: 1, sm: 2 }, zIndex: 1300 }}>
        <ModalDialog
          variant="outlined"
          sx={{
            width: '96vw',
            height: '92vh',
            maxWidth: '1240px',
            maxHeight: '940px',
            borderRadius: '24px',
            p: { xs: 2, sm: 3 },
            bgcolor: 'background.surface',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: 'xl'
          }}
        >
          {/* Header Bar */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1.5, borderBottom: '2px solid', borderColor: 'divider', flexWrap: 'wrap', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ bgcolor: 'primary.softBg', p: 1, borderRadius: 'xl', display: 'flex', color: 'primary.solidBg' }}>
                <History sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography level="title-lg" sx={{ fontWeight: 900, color: '#0F766E', fontSize: '1.25rem' }}>
                  TDSC Developmental Visit History & Multi-Version Graph
                </Typography>
                <Typography level="body-xs" color="neutral">
                  Initially displaying the Whole Version Graph (all visits combined). Select a specific visit version to inspect its scores.
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              {/* Patient Selector */}
              {patientList.length > 0 && (
                <Select
                  size="sm"
                  value={activeMrd}
                  onChange={(e, val) => {
                    if (val) {
                      setSelectedMrd(val);
                      setSelectedVisitId('ALL');
                    }
                  }}
                  startDecorator={<Person sx={{ fontSize: 18 }} />}
                  sx={{ minWidth: 220, borderRadius: 'md', fontWeight: 700 }}
                >
                  {patientList.map(pt => (
                    <Option key={pt.mrdNo} value={pt.mrdNo}>
                      {pt.name} ({pt.mrdNo}) — {pt.visits.length} Visit(s)
                    </Option>
                  ))}
                </Select>
              )}

              <ModalClose sx={{ position: 'static' }} />
            </Box>
          </Box>

          {/* Patient & Visit Version Selection Header */}
          <Box sx={{ mt: 2, mb: 2, p: 2, bgcolor: 'background.level1', borderRadius: 'xl', border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography level="title-md" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  Child: <span style={{ color: '#0F766E' }}>{activePatientData.name}</span>
                </Typography>
                <Chip size="sm" color="neutral" variant="solid" sx={{ fontWeight: 700 }}>
                  MRD: {activePatientData.mrdNo}
                </Chip>
                {activeVisits[0]?.dob && (
                  <Chip size="sm" color="neutral" variant="soft" sx={{ fontWeight: 700 }}>
                    DOB: {activeVisits[0].dob}
                  </Chip>
                )}
                {activeVisits[0]?.edd && (
                  <Chip size="sm" color="warning" variant="soft" sx={{ fontWeight: 700 }}>
                    EDD: {activeVisits[0].edd}
                  </Chip>
                )}
                <Chip size="sm" color="primary" variant="soft" sx={{ fontWeight: 700 }}>
                  Total Visits: {activeVisits.length}
                </Chip>
              </Box>

              {/* Submodule Switch Chips */}
              <Box sx={{ display: 'flex', gap: 1 }}>
                {subConfigList.map(sub => (
                  <Chip
                    key={sub.id}
                    size="sm"
                    variant={String(activeSubmoduleConfig.id) === String(sub.id) ? 'solid' : 'outlined'}
                    color={String(activeSubmoduleConfig.id) === String(sub.id) ? 'primary' : 'neutral'}
                    onClick={() => setSelectedSubmoduleKey(sub.id)}
                    sx={{ cursor: 'pointer', fontWeight: 700 }}
                  >
                    {sub.name}
                  </Chip>
                ))}
              </Box>
            </Box>

            {/* Visit Version Selection Chips */}
            {activeVisits.length === 0 ? (
              <Typography level="body-sm" color="neutral" sx={{ fontStyle: 'italic', py: 1 }}>
                ⚠️ No saved TDSC assessment visit records found for this patient yet.
              </Typography>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', maxWidth: '100%' }}>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1,
                    alignItems: 'center',
                    overflowX: 'auto',
                    flexWrap: 'nowrap',
                    maxWidth: { xs: '240px', sm: '380px', md: '560px', lg: '780px' },
                    pb: 0.5,
                    '&::-webkit-scrollbar': { height: '4px' },
                    '&::-webkit-scrollbar-track': { bgcolor: 'background.level2', borderRadius: '4px' },
                    '&::-webkit-scrollbar-thumb': { bgcolor: '#0F766E', borderRadius: '4px' }
                  }}
                >
                  <Chip
                    size="sm"
                    variant={isAllVisitsMode ? 'solid' : 'outlined'}
                    onClick={() => setSelectedVisitId('ALL')}
                    sx={{
                      cursor: 'pointer',
                      fontWeight: 800,
                      flexShrink: 0,
                      bgcolor: isAllVisitsMode ? '#0F766E' : 'transparent',
                      color: isAllVisitsMode ? '#fff' : 'text.primary'
                    }}
                  >
                    🌐 Whole Graph
                  </Chip>
                  {activeVisits.map((v, idx) => {
                    const colorTag = VISIT_COLORS[idx % VISIT_COLORS.length];
                    const isSelected = !isAllVisitsMode && String(activeVisit?.id) === String(v.id);
                    return (
                      <Chip
                        key={`leg_v_${v.id}`}
                        size="sm"
                        variant={isSelected ? 'solid' : 'soft'}
                        onClick={() => setSelectedVisitId(v.id)}
                        sx={{
                          cursor: 'pointer',
                          fontWeight: isSelected ? 900 : 600,
                          flexShrink: 0,
                          bgcolor: isSelected ? colorTag : 'background.level1',
                          color: isSelected ? '#fff' : 'text.primary',
                          border: `1px solid ${colorTag}`
                        }}
                      >
                        V{idx + 1}: {v.date} ({v.ageMonths}m) {isSelected ? '✓' : ''}
                      </Chip>
                    );
                  })}
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {/* Zoom Controls */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: 'background.level1', p: 0.5, borderRadius: 'md' }}>
                    <IconButton size="sm" variant="outlined" color="neutral" onClick={() => setZoomScale(z => Math.max(z - 0.25, 0.6))}>
                      <ZoomOut sx={{ fontSize: 16 }} />
                    </IconButton>
                    <Typography level="body-xs" sx={{ fontWeight: 800, px: 0.6, minWidth: '38px', textAlign: 'center' }}>
                      {Math.round(zoomScale * 100)}%
                    </Typography>
                    <IconButton size="sm" variant="outlined" color="neutral" onClick={() => setZoomScale(z => Math.min(z + 0.25, 2.5))}>
                      <ZoomIn sx={{ fontSize: 16 }} />
                    </IconButton>
                    {zoomScale !== 1 && (
                      <IconButton size="sm" variant="soft" color="warning" onClick={() => setZoomScale(1)}>
                        <RestartAlt sx={{ fontSize: 16 }} />
                      </IconButton>
                    )}
                  </Box>

                  {/* Full Screen Toggle Button */}
                  <Button
                    size="sm"
                    variant="soft"
                    color="primary"
                    startDecorator={<Fullscreen />}
                    onClick={() => setIsFullscreenGraph(true)}
                    sx={{ fontWeight: 800, borderRadius: 'md' }}
                  >
                    Full Screen
                  </Button>
                </Box>
              </Box>
            )}
          </Box>

          {/* Modal Main Content Area */}
          <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5, pr: 0.5 }}>

            {activeVisits.length === 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8, bgcolor: 'background.level1', borderRadius: 'xl' }}>
                <History sx={{ fontSize: 56, color: 'neutral.400', mb: 1.5 }} />
                <Typography level="title-lg" sx={{ fontWeight: 800, color: 'neutral.700' }}>
                  No TDSC Visit History
                </Typography>
                <Typography level="body-sm" color="neutral" sx={{ maxWidth: 420, textAlign: 'center', mt: 0.5 }}>
                  There are no saved TDSC scale assessment visit records found for {activePatientData.name} ({activePatientData.mrdNo}). Save an assessment to view history.
                </Typography>
              </Box>
            ) : activeVisit && (

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

                {/* TDSC STEPPED GRAPH CHART */}
                <Card variant="outlined" sx={{ p: 2, borderRadius: 'xl', boxShadow: 'sm' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1.5 }}>
                    <Box>
                      <Typography level="title-md" sx={{ fontWeight: 900, color: '#0F766E', display: 'flex', alignItems: 'center', gap: 1 }}>
                        📈 TDSC GRAPH — {activeSubmoduleConfig.name.toUpperCase()}
                      </Typography>
                      <Typography level="body-xs" color="neutral">
                        {isAllVisitsMode ? (
                          <span>Showing <b>Whole Version Graph</b> (all {activeVisits.length} visit versions combined). Click any visit chip above to view a specific version.</span>
                        ) : (
                          <span>Displaying scores for <b>Visit {activeVisitIndex + 1} ({activeVisit.date})</b> | Age: <b>{activeVisit.ageMonths} Months</b></span>
                        )}
                      </Typography>
                    </Box>

                    <Button
                      size="sm"
                      variant="outlined"
                      color="primary"
                      startDecorator={<Fullscreen />}
                      onClick={() => setIsFullscreenGraph(true)}
                      sx={{ fontWeight: 800, borderRadius: 'md' }}
                    >
                      Full Screen View
                    </Button>
                  </Box>

                  {/* THE GRAPH CONTAINER */}
                  <Box sx={{
                    width: '100%',
                    overflowX: {
                      xs: 'auto',
                      sm: 'auto',
                      md: 'auto',
                      lg: zoomScale > 1.0 ? 'auto' : 'hidden'
                    },
                    overflowY: 'visible',
                    WebkitOverflowScrolling: 'touch',
                    '&::-webkit-scrollbar': { height: '8px' },
                    '&::-webkit-scrollbar-track': { bgcolor: 'background.level2', borderRadius: '4px' },
                    '&::-webkit-scrollbar-thumb': { bgcolor: '#0F766E', borderRadius: '4px' },
                    pb: { xs: 1, lg: 0 }
                  }}>
                    <Box sx={{
                      width: zoomScale > 1.0 ? `${zoomScale * 100}%` : '100%',
                      minWidth: {
                        xs: zoomScale > 1.0 ? `${Math.max(920, Math.round(920 * zoomScale))}px` : '920px',
                        sm: zoomScale > 1.0 ? `${Math.max(940, Math.round(940 * zoomScale))}px` : '940px',
                        md: zoomScale > 1.0 ? `${Math.max(960, Math.round(960 * zoomScale))}px` : '960px',
                        lg: zoomScale > 1.0 ? '920px' : '100%'
                      },
                      transition: 'width 0.2s'
                    }}>
                      <Box sx={{
                        position: 'relative',
                        border: '1px solid',
                        borderColor: 'neutral.outlinedBorder',
                        borderRadius: 'md',
                        bgcolor: 'background.surface',
                        p: { xs: 1, sm: 1.5, md: 2 },
                        overflow: 'hidden'
                      }}>

                        {/* Header Title */}
                        <Box sx={{ border: '1.5px solid #0F172A', borderBottom: 'none', py: 0.8, textAlign: 'center', bgcolor: '#E2E8F0' }}>
                          <Typography level="title-md" sx={{ fontWeight: 900, color: '#0F172A', letterSpacing: '1px' }}>
                            {activeSubmoduleConfig.name.toUpperCase()} — {isAllVisitsMode ? 'WHOLE VERSION GRAPH (ALL VISITS)' : `VISIT ${activeVisitIndex + 1} (${activeVisit?.date})`}
                          </Typography>
                        </Box>

                        {/* MAIN CHART PLOTTING FRAME */}
                        <Box sx={{ position: 'relative', border: '1.5px solid #0F172A', bgcolor: '#FFFFFF', width: '100%' }}>
                          {/* Vertical Grid Lines */}
                          <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, pointerEvents: 'none' }}>
                            {activeSubmoduleConfig.ticks.map(m => {
                              const isSub2 = activeSubmoduleConfig.isSub2;
                              if (isSub2) {
                                if (m <= 36 || m >= 72) return null;
                                const linePosPct = ((m - 36) / 36) * 100;
                                return (
                                  <Box
                                    key={`grid_${m}`}
                                    sx={{
                                      position: 'absolute',
                                      left: `${linePosPct}%`,
                                      top: 0,
                                      bottom: 0,
                                      borderLeft: '1px solid #CBD5E1',
                                      zIndex: 1
                                    }}
                                  />
                                );
                              }
                              if (m === 0 || m === 36) return null;
                              return (
                                <Box
                                  key={`grid_${m}`}
                                  sx={{
                                    position: 'absolute',
                                    left: `${(m / 36) * 100}%`,
                                    top: 0,
                                    bottom: 0,
                                    borderLeft: '1px solid #CBD5E1',
                                    zIndex: 1
                                  }}
                                />
                              );
                            })}
                          </Box>

                          {/* Overlay Vertical Age Lines */}
                          {activeVisits.map((v, idx) => {
                            const isSelected = String(activeVisit?.id) === String(v.id);
                            if (!isAllVisitsMode && !isSelected) return null;

                            const colorTag = VISIT_COLORS[idx % VISIT_COLORS.length];
                            const ageM = v.ageMonths;
                            if (!ageM) return null;

                            return (
                              <Box
                                key={`age_line_v_${v.id}`}
                                onClick={() => setSelectedVisitId(v.id)}
                                title={`Visit ${idx + 1} (${v.date}, ${ageM}m)`}
                                sx={{
                                  position: 'absolute',
                                  top: -6,
                                  bottom: -6,
                                  left: `${getAgePct(ageM)}%`,
                                  width: '3px',
                                  bgcolor: colorTag,
                                  opacity: 1,
                                  zIndex: 25,
                                  cursor: 'pointer',
                                  boxShadow: `0 0 8px ${colorTag}`,
                                  transition: 'all 0.2s'
                                }}
                              >
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    top: -14,
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    bgcolor: colorTag,
                                    color: '#fff',
                                    px: 0.8,
                                    py: 0.15,
                                    borderRadius: 'xs',
                                    fontSize: '0.68rem',
                                    fontWeight: 900,
                                    whiteSpace: 'nowrap',
                                    border: '1px solid #FFF'
                                  }}
                                >
                                  Visit {idx + 1}: {ageM}m
                                </Box>
                              </Box>
                            );
                          })}

                          {/* Milestone Item Bars */}
                          <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 0.4, py: 1, width: '100%', zIndex: 2 }}>
                            {reversedItems.map(item => {
                              const leftPct = getItemLeftPct(item);
                              const rightPct = getItemRightPct(item);
                              const widthPct = Math.max(rightPct - leftPct, 0.5);
                              const isSub2 = activeSubmoduleConfig.isSub2;
                              const isRightSide = isSub2 ? (item.start >= 45 || leftPct >= 35) : (item.start >= 15 || leftPct >= 40 || rightPct >= 65);

                              const itemIndex = filteredItems.findIndex(i => i.id === item.id);
                              const isOdd = (itemIndex + 1) % 2 !== 0;
                              // Official CDC Trivandrum alternating bar styles:
                              // For 0-3 Years: Odd milestones (1, 3, 5...) are Dark Charcoal (#1E293B), Even are Light Gray (#CBD5E1)
                              // For 3-6 Years: Odd milestones (1, 3, 5...) are Light Gray (#CBD5E1), Even are Dark Charcoal (#1E293B)
                              const isDark = activeSubmoduleConfig.isSub2 ? !isOdd : isOdd;

                              if (isAllVisitsMode) {
                                const hasAnyDelay = activeVisits.some(v => v.scores[item.id] === 'F');
                                const isLatestAchieved = activeVisits[activeVisits.length - 1]?.scores[item.id] === 'P';

                                let baseBarBg = isDark ? '#1E293B' : '#CBD5E1';
                                let baseBorder = isDark ? '1px solid #0F172A' : '1px solid #94A3B8';
                                if (hasAnyDelay && !isLatestAchieved) {
                                  baseBarBg = isDark ? '#991B1B' : '#EF4444';
                                  baseBorder = isDark ? '1px solid #7F1D1D' : '1px solid #DC2626';
                                } else if (hasAnyDelay && isLatestAchieved) {
                                  baseBarBg = isDark ? '#047857' : '#10B981';
                                  baseBorder = isDark ? '1px solid #064E3B' : '1px solid #059669';
                                }

                                return (
                                  <Box
                                    key={`item_all_${item.id}`}
                                    sx={{
                                      position: 'relative',
                                      height: 22,
                                      display: 'flex',
                                      alignItems: 'center'
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        position: 'absolute',
                                        left: `${leftPct}%`,
                                        width: `${widthPct}%`,
                                        height: 20,
                                        bgcolor: baseBarBg,
                                        border: baseBorder,
                                        borderRadius: '2px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        px: 0.4,
                                        zIndex: 5,
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
                                      }}
                                    >
                                      <Box sx={{ display: 'flex', gap: 0.4, alignItems: 'center', overflow: 'hidden' }}>
                                        {activeVisits.map((v, vIdx) => {
                                          const s = v.scores[item.id] || '-';
                                          const visitBorderColor = VISIT_COLORS[vIdx % VISIT_COLORS.length];
                                          let scoreBg = '#475569';
                                          if (s === 'P') scoreBg = '#10B981';
                                          else if (s === 'F') scoreBg = '#EF4444';
                                          else if (s === 'R') scoreBg = '#F59E0B';

                                          return (
                                            <Box
                                              key={`bar_v_${v.id}_${item.id}`}
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedVisitId(v.id);
                                              }}
                                              title={`Click to select Visit ${vIdx + 1} (${v.date}, ${v.ageMonths}m): Score = ${s === 'P' ? 'Achieved (P)' : s === 'F' ? 'Delayed (F)' : s === 'R' ? 'Refused (R)' : 'Unassessed'}`}
                                              sx={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                bgcolor: scoreBg,
                                                color: '#FFF',
                                                px: 0.5,
                                                py: 0.1,
                                                borderRadius: '3px',
                                                fontSize: '0.6rem',
                                                fontWeight: 900,
                                                border: `1.5px solid ${visitBorderColor}`,
                                                lineHeight: 1,
                                                cursor: 'pointer',
                                                boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                                              }}
                                            >
                                              <span style={{ fontSize: '0.55rem', opacity: 0.85, marginRight: '2px' }}>V{vIdx + 1}:</span>
                                              <span>{s}</span>
                                            </Box>
                                          );
                                        })}
                                      </Box>
                                    </Box>

                                    <Box
                                      sx={{
                                        position: 'absolute',
                                        ...(isRightSide
                                          ? { right: `calc(100% - ${leftPct}% + 8px)`, textAlign: 'right' }
                                          : { left: `calc(${rightPct}% + 8px)`, textAlign: 'left' }
                                        ),
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        zIndex: 10,
                                        pointerEvents: 'none'
                                      }}
                                    >
                                      <Typography
                                        level="body-xs"
                                        sx={{
                                          fontWeight: 800,
                                          fontSize: '0.72rem',
                                          color: '#0F172A',
                                          bgcolor: 'rgba(255, 255, 255, 0.95)',
                                          px: 0.8,
                                          py: 0.15,
                                          borderRadius: '4px',
                                          whiteSpace: 'nowrap',
                                          border: '1px solid #CBD5E1',
                                          lineHeight: 1.2
                                        }}
                                      >
                                        {item.name}
                                      </Typography>
                                    </Box>
                                  </Box>
                                );
                              }

                              const score = activeVisit?.scores?.[item.id];

                              let barBg = isDark ? '#1E293B' : '#CBD5E1';
                              let textColor = isDark ? '#FFFFFF' : '#0F172A';
                              let borderStyle = isDark ? '1px solid #0F172A' : '1px solid #94A3B8';

                              if (score === 'P') {
                                barBg = isDark ? '#047857' : '#10B981';
                                borderStyle = isDark ? '1px solid #065F46' : '1px solid #059669';
                                textColor = '#FFFFFF';
                              } else if (score === 'F') {
                                barBg = isDark ? '#B91C1C' : '#EF4444';
                                borderStyle = isDark ? '1px solid #991B1B' : '1px solid #DC2626';
                                textColor = '#FFFFFF';
                              } else if (score === 'R') {
                                barBg = isDark ? '#B45309' : '#F59E0B';
                                borderStyle = isDark ? '1px solid #92400E' : '1px solid #D97706';
                                textColor = '#FFFFFF';
                              }

                              return (
                                <Box
                                  key={`item_${item.id}`}
                                  sx={{
                                    position: 'relative',
                                    height: 20,
                                    display: 'flex',
                                    alignItems: 'center'
                                  }}
                                >
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      left: `${leftPct}%`,
                                      width: `${widthPct}%`,
                                      height: 18,
                                      bgcolor: barBg,
                                      border: borderStyle,
                                      borderRadius: '2px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      zIndex: 5,
                                      boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
                                    }}
                                  >
                                    {score && (
                                      <Typography
                                        level="body-xs"
                                        sx={{
                                          fontSize: '0.65rem',
                                          fontWeight: 900,
                                          color: textColor,
                                          lineHeight: 1
                                        }}
                                      >
                                        {score}
                                      </Typography>
                                    )}
                                  </Box>

                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      ...(isRightSide
                                        ? { right: `calc(100% - ${leftPct}% + 8px)`, textAlign: 'right' }
                                        : { left: `calc(${rightPct}% + 8px)`, textAlign: 'left' }
                                      ),
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      zIndex: 10,
                                      pointerEvents: 'none'
                                    }}
                                  >
                                    <Typography
                                      level="body-xs"
                                      sx={{
                                        fontWeight: 800,
                                        fontSize: '0.72rem',
                                        color: '#0F172A',
                                        bgcolor: 'rgba(255, 255, 255, 0.95)',
                                        px: 0.8,
                                        py: 0.15,
                                        borderRadius: '4px',
                                        whiteSpace: 'nowrap',
                                        border: '1px solid #CBD5E1',
                                        lineHeight: 1.2
                                      }}
                                    >
                                      {item.name}
                                    </Typography>
                                  </Box>
                                </Box>
                              );
                            })}
                          </Box>
                        </Box>

                        {/* X-Axis Ticks */}
                        <Box sx={{ position: 'relative', height: 48, border: '1.5px solid #0F172A', borderTop: 'none', bgcolor: 'background.level1', pt: 0.5, width: '100%' }}>
                          <Box sx={{ position: 'relative', height: 24, width: '100%' }}>
                            {activeSubmoduleConfig.ticks.map(m => {
                              const isSub2 = activeSubmoduleConfig.isSub2;
                              const tickPosPct = isSub2 ? ((m - 36) / 36) * 100 : (m / 36) * 100;
                              const labelPosPct = isSub2 ? ((m - 36) / 36) * 100 : (m / 36) * 100;

                              return (
                                <React.Fragment key={`tick_m_${m}`}>
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      left: `${tickPosPct}%`,
                                      top: 0,
                                      width: 1,
                                      height: 6,
                                      bgcolor: '#0F172A',
                                      transform: 'translateX(-50%)'
                                    }}
                                  />
                                  <Typography
                                    level="body-xs"
                                    sx={{
                                      position: 'absolute',
                                      left: `${labelPosPct}%`,
                                      top: 8,
                                      transform: 'translateX(-50%)',
                                      fontSize: isSub2 ? '0.62rem' : '0.65rem',
                                      fontWeight: 900,
                                      color: '#0F172A',
                                      lineHeight: 1
                                    }}
                                  >
                                    {m}
                                  </Typography>
                                </React.Fragment>
                              );
                            })}
                          </Box>
                          <Typography level="body-xs" sx={{ textAlign: 'center', fontWeight: 900, color: 'text.primary', letterSpacing: '2px', fontSize: '0.7rem', mt: 0.2 }}>
                            AGE IN MONTHS
                          </Typography>
                        </Box>

                      </Box>
                    </Box>
                  </Box>
                </Card>

                {/* Selected Visit Details Card */}
                <Card variant="outlined" sx={{ p: 2, borderRadius: 'xl', bgcolor: 'background.surface', boxShadow: 'sm' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                        <Typography level="title-md" sx={{ fontWeight: 900, color: '#0F766E' }}>
                          Visit {activeVisitIndex + 1} Result ({activeVisit.date})
                        </Typography>
                        <Chip
                          size="md"
                          color={activeVisit.testResult?.includes('Lag') || activeVisit.testResult?.includes('Delay') ? 'danger' : 'success'}
                          variant="solid"
                          sx={{ fontWeight: 800 }}
                        >
                          {activeVisit.testResult || 'Normal Development'}
                        </Chip>
                      </Box>
                      <Typography level="body-xs" color="neutral">
                        Chronological Age: <b>{activeVisit.ageMonths} Months</b> | Examiner: <b>{activeVisit.examinerName || 'N/A'}</b>
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      {onLoadVisitToForm && (
                        <Button
                          size="sm"
                          variant="soft"
                          color="primary"
                          startDecorator={<Edit />}
                          onClick={() => {
                            onLoadVisitToForm(activeVisit);
                            onClose();
                          }}
                        >
                          Load to Active Form
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outlined"
                        color="primary"
                        loading={isGeneratingPdf}
                        startDecorator={<Download />}
                        onClick={() => handleDownloadVisitPdf(activeVisit)}
                      >
                        Export Visit PDF
                      </Button>
                    </Box>
                  </Box>

                  {activeVisit.remarks && (
                    <Box sx={{ mt: 1.5, p: 1.2, bgcolor: 'background.level1', borderRadius: 'md', borderLeft: '4px solid #0F766E' }}>
                      <Typography level="body-xs" sx={{ fontWeight: 700, color: '#0F172A' }}>
                        Clinical Notes: <span style={{ fontWeight: 400 }}>{activeVisit.remarks}</span>
                      </Typography>
                    </Box>
                  )}

                  {/* Delayed Milestones & Remarks for Active Visit */}
                  {(() => {
                    const delayedItemsInActive = filteredItems.filter(it => activeVisit.scores?.[it.id] === 'F');
                    if (delayedItemsInActive.length === 0) return null;

                    return (
                      <Box sx={{ mt: 2, p: 2, bgcolor: '#FEF2F2', borderRadius: 'lg', border: '1px solid #FECACA', borderLeft: '5px solid #DC2626' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                          <Typography level="title-sm" sx={{ fontWeight: 800, color: '#991B1B', display: 'flex', alignItems: 'center', gap: 1 }}>
                            ⚠️ Delayed Milestones & Remarks for Visit {activeVisitIndex + 1} ({activeVisit.date})
                          </Typography>
                          <Chip size="sm" color="danger" variant="solid">
                            {delayedItemsInActive.length} Delayed Item{delayedItemsInActive.length > 1 ? 's' : ''}
                          </Chip>
                        </Box>

                        <Table size="sm" variant="plain" sx={{ '& th': { bgcolor: 'transparent', fontWeight: 700, color: '#7F1D1D' } }}>
                          <thead>
                            <tr>
                              <th style={{ width: '8%', textAlign: 'center' }}>#</th>
                              <th style={{ width: '42%' }}>Milestone Item</th>
                              <th style={{ width: '18%' }}>Age Span</th>
                              <th style={{ width: '32%' }}>Reason for Delay / Remark</th>
                            </tr>
                          </thead>
                          <tbody>
                            {delayedItemsInActive.map(item => (
                              <tr key={`visit_delay_${item.id}`}>
                                <td style={{ textAlign: 'center', fontWeight: 700, color: '#991B1B' }}>{item.id}</td>
                                <td style={{ fontWeight: 600 }}>{item.name}</td>
                                <td><Chip size="sm" variant="soft" color="neutral">{item.start}–{item.end}m</Chip></td>
                                <td>
                                  {activeVisit.delayReasons?.[item.id] ? (
                                    <Typography level="body-xs" sx={{ fontWeight: 700, color: '#B91C1C' }}>
                                      💬 {activeVisit.delayReasons[item.id]}
                                    </Typography>
                                  ) : (
                                    <Typography level="body-xs" color="neutral" sx={{ fontStyle: 'italic' }}>
                                      No remark entered
                                    </Typography>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </Box>
                    );
                  })()}
                </Card>

                {/* Longitudinal Milestone Trajectory Matrix Across All Visits */}
                <Card variant="outlined" sx={{ p: 2, borderRadius: 'xl', boxShadow: 'sm' }}>
                  <Typography level="title-md" sx={{ fontWeight: 800, mb: 1.5, color: '#0F766E' }}>
                    📊 Longitudinal Milestone Trajectory Matrix Across All Visits
                  </Typography>

                  <Table variant="outlined" sx={{ '& th': { bgcolor: 'background.level1', fontWeight: 700 } }}>
                    <thead>
                      <tr>
                        <th style={{ width: '35%' }}>Milestone Item</th>
                        <th>Normal Range</th>
                        {activeVisits.map((v, idx) => (
                          <th
                            key={`th_v_${v.id}`}
                            style={{
                              textAlign: 'center',
                              cursor: 'pointer',
                              backgroundColor: (!isAllVisitsMode && String(activeVisit.id) === String(v.id)) ? '#E0F2FE' : 'inherit'
                            }}
                            onClick={() => setSelectedVisitId(v.id)}
                            title={`Click to view Visit ${idx + 1} graph`}
                          >
                            Visit {idx + 1} {(!isAllVisitsMode && String(activeVisit.id) === String(v.id)) ? '⭐' : ''}<br />
                            <span style={{ fontSize: '0.75rem', fontWeight: 400 }}>{v.date} ({v.ageMonths}m)</span>
                          </th>
                        ))}
                        <th style={{ textAlign: 'center' }}>Trajectory</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredItems.map(item => {
                        const scoresByVisit = activeVisits.map(v => v.scores[item.id] || '-');
                        const firstScore = scoresByVisit[0];
                        const lastScore = scoresByVisit[scoresByVisit.length - 1];

                        let statusBadge = <Chip size="sm" color="neutral" variant="soft">-</Chip>;
                        if (firstScore === 'F' && lastScore === 'P') {
                          statusBadge = <Chip size="sm" color="success" variant="solid">Resolved (P)</Chip>;
                        } else if (lastScore === 'P') {
                          statusBadge = <Chip size="sm" color="success" variant="soft">Achieved</Chip>;
                        } else if (lastScore === 'F') {
                          statusBadge = <Chip size="sm" color="danger" variant="solid">Delayed (F)</Chip>;
                        } else if (lastScore === 'R') {
                          statusBadge = <Chip size="sm" color="warning" variant="solid">Refused (R)</Chip>;
                        }

                        return (
                          <tr key={`matrix_${item.id}`}>
                            <td style={{ fontWeight: 600 }}>{item.name}</td>
                            <td>{item.start}–{item.end}m</td>
                            {scoresByVisit.map((s, idx) => {
                              const v = activeVisits[idx];
                              const reason = v?.delayReasons?.[item.id];
                              return (
                                <td
                                  key={`cell_${item.id}_${idx}`}
                                  style={{
                                    textAlign: 'center',
                                    verticalAlign: 'middle',
                                    backgroundColor: (!isAllVisitsMode && String(activeVisit.id) === String(activeVisits[idx].id)) ? '#F0F9FF' : 'transparent'
                                  }}
                                >
                                  {s === 'P' ? (
                                    <Chip size="sm" color="success" variant="solid">P</Chip>
                                  ) : s === 'F' ? (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 0.3, gap: 0.3 }}>
                                      <Chip size="sm" color="danger" variant="solid" title={reason ? `Delayed: ${reason}` : 'Delayed (F)'}>
                                        F
                                      </Chip>
                                      {reason && (
                                        <Typography
                                          level="body-xs"
                                          sx={{
                                            fontSize: '0.62rem',
                                            color: '#B91C1C',
                                            fontStyle: 'italic',
                                            maxWidth: 130,
                                            lineHeight: 1.1,
                                            wordBreak: 'break-word',
                                            display: 'block'
                                          }}
                                          title={`Remark: ${reason}`}
                                        >
                                          💬 {reason}
                                        </Typography>
                                      )}
                                    </Box>
                                  ) : s === 'R' ? (
                                    <Chip size="sm" color="warning" variant="solid">R</Chip>
                                  ) : (
                                    <Typography level="body-xs" color="neutral">-</Typography>
                                  )}
                                </td>
                              );
                            })}
                            <td style={{ textAlign: 'center' }}>{statusBadge}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </Card>

              </Box>
            )}

          </Box>

          {/* Modal Footer */}
          <Box sx={{ pt: 1.5, mt: 1.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography level="body-xs" color="neutral">
              TDSC Visit History Modal — Trivandrum CDC Standardization Chart
            </Typography>

            <Button variant="solid" color="neutral" onClick={onClose} sx={{ borderRadius: 'md', px: 3 }}>
              Close
            </Button>
          </Box>
        </ModalDialog>
      </Modal>

      {/* Fullscreen TDSC Graph Overlay Modal */}
      <Modal
        open={isFullscreenGraph}
        onClose={() => setIsFullscreenGraph(false)}
        sx={{ display: 'flex', zIndex: 1400 }}
      >
        <ModalDialog
          variant="plain"
          sx={{
            width: '100vw',
            height: '100vh',
            maxWidth: '100vw',
            maxHeight: '100vh',
            borderRadius: 0,
            p: { xs: 1.5, sm: 2.5 },
            bgcolor: 'background.surface',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Header Bar */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1.5, mb: 1, borderBottom: '2px solid', borderColor: 'divider', gap: 1.5, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography level="title-lg" sx={{ fontWeight: 900, color: '#0F766E', display: 'flex', alignItems: 'center', gap: 1, fontSize: '1.25rem' }}>
                📈 TDSC GRAPH — {activeSubmoduleConfig.name.toUpperCase()} (FULL SCREEN)
              </Typography>
              <Chip size="sm" color="neutral" variant="solid" sx={{ fontWeight: 700 }}>
                Child: {activePatientData.name} ({activePatientData.mrdNo})
              </Chip>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              {/* Submodule Switch Chips */}
              <Box sx={{ display: 'flex', gap: 1 }}>
                {subConfigList.map(sub => (
                  <Chip
                    key={`fs_sub_${sub.id}`}
                    size="sm"
                    variant={String(activeSubmoduleConfig.id) === String(sub.id) ? 'solid' : 'outlined'}
                    color={String(activeSubmoduleConfig.id) === String(sub.id) ? 'primary' : 'neutral'}
                    onClick={() => setSelectedSubmoduleKey(sub.id)}
                    sx={{ cursor: 'pointer', fontWeight: 700 }}
                  >
                    {sub.name}
                  </Chip>
                ))}
              </Box>

              {/* Zoom Controls */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: 'background.level1', p: 0.5, borderRadius: 'md' }}>
                <IconButton size="sm" variant="outlined" color="neutral" onClick={() => setZoomScale(z => Math.max(z - 0.25, 0.6))}>
                  <ZoomOut sx={{ fontSize: 16 }} />
                </IconButton>
                <Typography level="body-xs" sx={{ fontWeight: 800, px: 0.6, minWidth: '38px', textAlign: 'center' }}>
                  {Math.round(zoomScale * 100)}%
                </Typography>
                <IconButton size="sm" variant="outlined" color="neutral" onClick={() => setZoomScale(z => Math.min(z + 0.25, 2.5))}>
                  <ZoomIn sx={{ fontSize: 16 }} />
                </IconButton>
                {zoomScale !== 1 && (
                  <IconButton size="sm" variant="soft" color="warning" onClick={() => setZoomScale(1)}>
                    <RestartAlt sx={{ fontSize: 16 }} />
                  </IconButton>
                )}
              </Box>

              {/* Exit Fullscreen Button */}
              <Button
                size="sm"
                variant="solid"
                color="neutral"
                startDecorator={<FullscreenExit />}
                onClick={() => setIsFullscreenGraph(false)}
                sx={{ fontWeight: 800, borderRadius: 'md', px: 2 }}
              >
                Exit Full Screen
              </Button>
            </Box>
          </Box>

          {/* Version Selector Row */}
          <Box
            sx={{
              display: 'flex',
              gap: 1.2,
              alignItems: 'center',
              overflowX: 'auto',
              flexWrap: 'nowrap',
              pb: 0.8,
              mb: 1.5,
              borderBottom: '1px solid',
              borderColor: 'divider',
              '&::-webkit-scrollbar': { height: '5px' },
              '&::-webkit-scrollbar-track': { bgcolor: 'background.level2', borderRadius: '4px' },
              '&::-webkit-scrollbar-thumb': { bgcolor: '#0F766E', borderRadius: '4px' }
            }}
          >
            <Typography level="body-xs" sx={{ fontWeight: 900, color: 'text.secondary', mr: 0.5, whiteSpace: 'nowrap', flexShrink: 0 }}>
              View Version:
            </Typography>

            <Chip
              size="sm"
              variant={isAllVisitsMode ? 'solid' : 'outlined'}
              onClick={() => setSelectedVisitId('ALL')}
              startDecorator={<Timeline sx={{ fontSize: 16 }} />}
              sx={{
                cursor: 'pointer',
                fontWeight: 900,
                flexShrink: 0,
                bgcolor: isAllVisitsMode ? '#0F766E' : 'transparent',
                color: isAllVisitsMode ? '#fff' : 'text.primary',
                px: 1.5,
                py: 0.6
              }}
            >
              🌐 Whole Version Graph (All Visits) {isAllVisitsMode ? '✓' : ''}
            </Chip>

            {activeVisits.map((v, idx) => {
              const colorTag = VISIT_COLORS[idx % VISIT_COLORS.length];
              const isSelected = !isAllVisitsMode && String(activeVisit?.id) === String(v.id);
              const isDelay = (v.testResult || '').toLowerCase().includes('lag') || (v.testResult || '').toLowerCase().includes('delay');
              return (
                <Chip
                  key={`fs_v_chip_${v.id}`}
                  size="sm"
                  variant={isSelected ? 'solid' : 'outlined'}
                  color={isSelected ? 'primary' : (isDelay ? 'warning' : 'neutral')}
                  onClick={() => setSelectedVisitId(v.id)}
                  startDecorator={<CalendarMonth sx={{ fontSize: 16 }} />}
                  sx={{
                    cursor: 'pointer',
                    fontWeight: 800,
                    flexShrink: 0,
                    borderLeft: `4px solid ${colorTag}`,
                    px: 1.5,
                    py: 0.6
                  }}
                >
                  Visit {idx + 1}: {v.date} ({v.ageMonths} mos) {isSelected ? '⭐ (Selected)' : ''}
                </Chip>
              );
            })}
          </Box>

          {/* Fullscreen Graph Container */}
          <Box sx={{
            flex: 1,
            width: '100%',
            overflow: 'auto',
            WebkitOverflowScrolling: 'touch',
            bgcolor: 'background.level1',
            p: { xs: 1, sm: 1.5 },
            borderRadius: 'xl',
            border: '1px solid',
            borderColor: 'divider',
            '&::-webkit-scrollbar': { height: '8px', width: '8px' },
            '&::-webkit-scrollbar-track': { bgcolor: 'background.level2', borderRadius: '4px' },
            '&::-webkit-scrollbar-thumb': { bgcolor: '#0F766E', borderRadius: '4px' }
          }}>
            <Box sx={{
              width: zoomScale > 1.0 ? `${zoomScale * 100}%` : '100%',
              minWidth: {
                xs: zoomScale > 1.0 ? `${Math.max(920, Math.round(920 * zoomScale))}px` : '920px',
                sm: zoomScale > 1.0 ? `${Math.max(940, Math.round(940 * zoomScale))}px` : '940px',
                md: zoomScale > 1.0 ? `${Math.max(960, Math.round(960 * zoomScale))}px` : '960px',
                lg: zoomScale > 1.0 ? '920px' : '100%'
              },
              transition: 'width 0.2s'
            }}>
              <Box sx={{
                position: 'relative',
                border: '1px solid',
                borderColor: 'neutral.outlinedBorder',
                borderRadius: 'md',
                bgcolor: 'background.surface',
                p: { xs: 1, sm: 1.5, md: 2 },
                overflow: 'hidden'
              }}>

                {/* Header Title */}
                <Box sx={{ border: '1.5px solid #0F172A', borderBottom: 'none', py: 0.8, textAlign: 'center', bgcolor: '#E2E8F0' }}>
                  <Typography level="title-md" sx={{ fontWeight: 900, color: '#0F172A', letterSpacing: '1px' }}>
                    {activeSubmoduleConfig.name.toUpperCase()} — {isAllVisitsMode ? 'WHOLE VERSION GRAPH (ALL VISITS)' : `VISIT ${activeVisitIndex + 1} (${activeVisit?.date})`}
                  </Typography>
                </Box>

                {/* MAIN CHART PLOTTING FRAME */}
                <Box sx={{ position: 'relative', border: '1.5px solid #0F172A', bgcolor: '#FFFFFF', width: '100%' }}>
                  {/* Vertical Grid Lines */}
                  <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, pointerEvents: 'none' }}>
                    {activeSubmoduleConfig.ticks.map(m => {
                      const isSub2 = activeSubmoduleConfig.isSub2;
                      if (isSub2) {
                        if (m <= 36 || m >= 72) return null;
                        const linePosPct = ((m - 36) / 36) * 100;
                        return (
                          <Box
                            key={`fs_grid_${m}`}
                            sx={{
                              position: 'absolute',
                              left: `${linePosPct}%`,
                              top: 0,
                              bottom: 0,
                              borderLeft: '1px solid #CBD5E1',
                              zIndex: 1
                            }}
                          />
                        );
                      }
                      if (m === 0 || m === 36) return null;
                      return (
                        <Box
                          key={`fs_grid_${m}`}
                          sx={{
                            position: 'absolute',
                            left: `${(m / 36) * 100}%`,
                            top: 0,
                            bottom: 0,
                            borderLeft: '1px solid #CBD5E1',
                            zIndex: 1
                          }}
                        />
                      );
                    })}
                  </Box>

                  {/* Overlay Vertical Age Lines */}
                  {activeVisits.map((v, idx) => {
                    const isSelected = String(activeVisit?.id) === String(v.id);
                    if (!isAllVisitsMode && !isSelected) return null;

                    const colorTag = VISIT_COLORS[idx % VISIT_COLORS.length];
                    const ageM = v.ageMonths;
                    if (!ageM) return null;

                    return (
                      <Box
                        key={`fs_age_line_v_${v.id}`}
                        onClick={() => setSelectedVisitId(v.id)}
                        title={`Visit ${idx + 1} (${v.date}, ${ageM}m)`}
                        sx={{
                          position: 'absolute',
                          top: -6,
                          bottom: -6,
                          left: `${getAgePct(ageM)}%`,
                          width: '3px',
                          bgcolor: colorTag,
                          opacity: 1,
                          zIndex: 25,
                          cursor: 'pointer',
                          boxShadow: `0 0 8px ${colorTag}`,
                          transition: 'all 0.2s'
                        }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            top: -14,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            bgcolor: colorTag,
                            color: '#fff',
                            px: 0.8,
                            py: 0.15,
                            borderRadius: 'xs',
                            fontSize: '0.68rem',
                            fontWeight: 900,
                            whiteSpace: 'nowrap',
                            border: '1px solid #FFF'
                          }}
                        >
                          Visit {idx + 1}: {ageM}m
                        </Box>
                      </Box>
                    );
                  })}

                  {/* Milestone Item Bars */}
                  <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 0.4, py: 1, width: '100%', zIndex: 2 }}>
                    {reversedItems.map(item => {
                      const leftPct = getItemLeftPct(item);
                      const rightPct = getItemRightPct(item);
                      const widthPct = Math.max(rightPct - leftPct, 0.5);
                      const isSub2 = activeSubmoduleConfig.isSub2;
                      const isRightSide = isSub2 ? (item.start >= 45 || leftPct >= 35) : (item.start >= 15 || leftPct >= 40 || rightPct >= 65);

                      const itemIndex = filteredItems.findIndex(i => i.id === item.id);
                      const isOdd = (itemIndex + 1) % 2 !== 0;
                      // Official CDC Trivandrum alternating bar styles:
                      // For 0-3 Years: Odd milestones (1, 3, 5...) are Dark Charcoal (#1E293B), Even are Light Gray (#CBD5E1)
                      // For 3-6 Years: Odd milestones (1, 3, 5...) are Light Gray (#CBD5E1), Even are Dark Charcoal (#1E293B)
                      const isDark = activeSubmoduleConfig.isSub2 ? !isOdd : isOdd;

                      if (isAllVisitsMode) {
                        const hasAnyDelay = activeVisits.some(v => v.scores[item.id] === 'F');
                        const isLatestAchieved = activeVisits[activeVisits.length - 1]?.scores[item.id] === 'P';

                        let baseBarBg = isDark ? '#1E293B' : '#CBD5E1';
                        let baseBorder = isDark ? '1px solid #0F172A' : '1px solid #94A3B8';
                        if (hasAnyDelay && !isLatestAchieved) {
                          baseBarBg = isDark ? '#991B1B' : '#EF4444';
                          baseBorder = isDark ? '1px solid #7F1D1D' : '1px solid #DC2626';
                        } else if (hasAnyDelay && isLatestAchieved) {
                          baseBarBg = isDark ? '#047857' : '#10B981';
                          baseBorder = isDark ? '1px solid #064E3B' : '1px solid #059669';
                        }

                        return (
                          <Box key={`fs_item_all_${item.id}`} sx={{ position: 'relative', height: 22, display: 'flex', alignItems: 'center' }}>
                            <Box
                              sx={{
                                position: 'absolute',
                                left: `${leftPct}%`,
                                width: `${widthPct}%`,
                                height: 20,
                                bgcolor: baseBarBg,
                                border: baseBorder,
                                borderRadius: '2px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                px: 0.4,
                                zIndex: 5,
                                boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
                              }}
                            >
                              <Box sx={{ display: 'flex', gap: 0.4, alignItems: 'center', overflow: 'hidden' }}>
                                {activeVisits.map((v, vIdx) => {
                                  const s = v.scores[item.id] || '-';
                                  const visitBorderColor = VISIT_COLORS[vIdx % VISIT_COLORS.length];
                                  let scoreBg = '#475569';
                                  if (s === 'P') scoreBg = '#10B981';
                                  else if (s === 'F') scoreBg = '#EF4444';
                                  else if (s === 'R') scoreBg = '#F59E0B';

                                  return (
                                    <Box
                                      key={`fs_bar_v_${v.id}_${item.id}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedVisitId(v.id);
                                      }}
                                      title={`Click to select Visit ${vIdx + 1} (${v.date}, ${v.ageMonths}m): Score = ${s === 'P' ? 'Achieved (P)' : s === 'F' ? 'Delayed (F)' : s === 'R' ? 'Refused (R)' : 'Unassessed'}`}
                                      sx={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        bgcolor: scoreBg,
                                        color: '#FFF',
                                        px: 0.5,
                                        py: 0.1,
                                        borderRadius: '3px',
                                        fontSize: '0.6rem',
                                        fontWeight: 900,
                                        border: `1.5px solid ${visitBorderColor}`,
                                        lineHeight: 1,
                                        cursor: 'pointer',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                                      }}
                                    >
                                      <span style={{ fontSize: '0.55rem', opacity: 0.85, marginRight: '2px' }}>V{vIdx + 1}:</span>
                                      <span>{s}</span>
                                    </Box>
                                  );
                                })}
                              </Box>
                            </Box>

                            <Box
                              sx={{
                                position: 'absolute',
                                ...(isRightSide
                                  ? { right: `calc(100% - ${leftPct}% + 8px)`, textAlign: 'right' }
                                  : { left: `calc(${rightPct}% + 8px)`, textAlign: 'left' }
                                ),
                                display: 'inline-flex',
                                alignItems: 'center',
                                zIndex: 10,
                                pointerEvents: 'none'
                              }}
                            >
                              <Typography
                                level="body-xs"
                                sx={{
                                  fontWeight: 800,
                                  fontSize: '0.72rem',
                                  color: '#0F172A',
                                  bgcolor: 'rgba(255, 255, 255, 0.95)',
                                  px: 0.8,
                                  py: 0.15,
                                  borderRadius: '4px',
                                  whiteSpace: 'nowrap',
                                  border: '1px solid #CBD5E1',
                                  lineHeight: 1.2
                                }}
                              >
                                {item.name}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      }

                      const score = activeVisit ? activeVisit.scores[item.id] : null;
                      let barBg = isDark ? '#1E293B' : '#CBD5E1';
                      let textColor = isDark ? '#FFFFFF' : '#0F172A';
                      let borderStyle = isDark ? '1px solid #0F172A' : '1px solid #94A3B8';

                      if (score === 'P') {
                        barBg = isDark ? '#047857' : '#10B981';
                        borderStyle = isDark ? '1px solid #065F46' : '1px solid #059669';
                        textColor = '#FFFFFF';
                      } else if (score === 'F') {
                        barBg = isDark ? '#B91C1C' : '#EF4444';
                        borderStyle = isDark ? '1px solid #991B1B' : '1px solid #DC2626';
                        textColor = '#FFFFFF';
                      } else if (score === 'R') {
                        barBg = isDark ? '#B45309' : '#F59E0B';
                        borderStyle = isDark ? '1px solid #92400E' : '1px solid #D97706';
                        textColor = '#FFFFFF';
                      }

                      return (
                        <Box key={`fs_item_${item.id}`} sx={{ position: 'relative', height: 20, display: 'flex', alignItems: 'center' }}>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: `${leftPct}%`,
                              width: `${widthPct}%`,
                              height: 18,
                              bgcolor: barBg,
                              border: borderStyle,
                              borderRadius: '2px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              zIndex: 5,
                              boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
                            }}
                          >
                            {score && (
                              <Typography level="body-xs" sx={{ fontSize: '0.65rem', fontWeight: 900, color: textColor, lineHeight: 1 }}>
                                {score}
                              </Typography>
                            )}
                          </Box>

                          <Box
                            sx={{
                              position: 'absolute',
                              ...(isRightSide
                                ? { right: `calc(100% - ${leftPct}% + 8px)`, textAlign: 'right' }
                                : { left: `calc(${rightPct}% + 8px)`, textAlign: 'left' }
                              ),
                              display: 'inline-flex',
                              alignItems: 'center',
                              zIndex: 10,
                              pointerEvents: 'none'
                            }}
                          >
                            <Typography
                              level="body-xs"
                              sx={{
                                fontWeight: 800,
                                fontSize: '0.72rem',
                                color: '#0F172A',
                                bgcolor: 'rgba(255, 255, 255, 0.95)',
                                px: 0.8,
                                py: 0.15,
                                borderRadius: '4px',
                                whiteSpace: 'nowrap',
                                border: '1px solid #CBD5E1',
                                lineHeight: 1.2
                              }}
                            >
                              {item.name}
                            </Typography>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>

                {/* X-Axis Ticks */}
                <Box sx={{ position: 'relative', height: 48, border: '1.5px solid #0F172A', borderTop: 'none', bgcolor: 'background.level1', pt: 0.5, width: '100%' }}>
                  <Box sx={{ position: 'relative', height: 24, width: '100%' }}>
                    {activeSubmoduleConfig.ticks.map(m => {
                      const isSub2 = activeSubmoduleConfig.isSub2;
                      const tickPosPct = isSub2 ? ((m - 36) / 36) * 100 : (m / 36) * 100;
                      const labelPosPct = isSub2 ? ((m - 36) / 36) * 100 : (m / 36) * 100;

                      return (
                        <React.Fragment key={`fs_tick_${m}`}>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: `${tickPosPct}%`,
                              top: 0,
                              width: 1,
                              height: 6,
                              bgcolor: '#0F172A',
                              transform: 'translateX(-50%)'
                            }}
                          />
                          <Typography
                            level="body-xs"
                            sx={{
                              position: 'absolute',
                              left: `${labelPosPct}%`,
                              top: 8,
                              transform: 'translateX(-50%)',
                              fontSize: isSub2 ? '0.62rem' : '0.65rem',
                              fontWeight: 900,
                              color: '#0F172A',
                              lineHeight: 1
                            }}
                          >
                            {m}
                          </Typography>
                        </React.Fragment>
                      );
                    })}
                  </Box>
                  <Typography level="body-xs" sx={{ textAlign: 'center', fontWeight: 900, color: 'text.primary', letterSpacing: '2px', fontSize: '0.7rem', mt: 0.2 }}>
                    AGE IN MONTHS
                  </Typography>
                </Box>

              </Box>
            </Box>
          </Box>
        </ModalDialog>
      </Modal>
    </>
  );
}
