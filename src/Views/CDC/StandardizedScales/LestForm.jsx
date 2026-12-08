import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Button, Divider, Input, IconButton, Modal, ModalDialog, ModalClose,
  Tabs, TabList, Tab, Card, Grid,
  Textarea, FormLabel, FormControl, Table, Chip
} from '@mui/joy';
import {
  Person, Edit,
  History, CheckCircle, Search, TextSnippet, RotateLeft, Download, ShowChart,
  ZoomIn, ZoomOut, Fullscreen, RestartAlt
} from '@mui/icons-material';
import LestPdfDocument from './LestPdfDocument';
import { succesNofity, warningNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import SelectPatientRecord from '../components/SelectPatientRecord';
import LestHistoryModal from './components/LestHistoryModal';
import MilestoneDelayReasonModal from './components/MilestoneDelayReasonModal';
import DoctorEmployeeSelect from '../Masters/DoctorEmployeeSelect';
import {
  useQuestionsByModuleName,
  saveLestAssessmentApi,
  useLestAssessmentsByDate,
  useAssignedPatientsFormatted,
  useDoctorEmployees
} from '../../../commonApi/commonApi';
import {
  extractPatientDemographics, isPatientUnder2Years,
  getAppropriateAssessmentAge, validateDobAndEdd
} from '../utils/patientUtils';
import { exportAndDownloadPdf } from '../utils/pdfExportUtils';
import {
  SCORE_TEXT_TO_NUMERIC,
  SCORE_NUMERIC_TO_TEXT,
  isMilestoneApplicableForAge,
  LEST_ITEMS_MASTER,
  LEST_0_3_GRAPH_ITEMS,
  LEST_3_6_GRAPH_ITEMS
} from './utils/scaleConstants';

// Score encoding mapping and milestone helpers (re-exported from centralized scaleConstants)
export {
  SCORE_TEXT_TO_NUMERIC,
  SCORE_NUMERIC_TO_TEXT,
  isMilestoneApplicableForAge,
  LEST_ITEMS_MASTER,
  LEST_0_3_GRAPH_ITEMS,
  LEST_3_6_GRAPH_ITEMS
};

const INITIAL_FORM_STATE = {
  assignment_id: null,
  dev_id: null,
  em_id: null,
  name: '',
  mrdNo: '',
  dob: '',
  edd: '',
  date: new Date().toISOString().split('T')[0],
  ageMonths: '',
  ageYears: '',
  gender: '',
  informant: '',

  // Scores: { [itemId]: 'P' | 'F' | 'R' }
  scores: {},
  // Delay Reasons / Remarks: { [itemId]: 'reason text' }
  delayReasons: {},

  testResult: '',
  remarks: '',
  examinerName: '',
  signature: ''
};

export default function LestForm({ isHistoryModalOpen: externalHistoryModalOpen, setIsHistoryModalOpen: externalSetIsHistoryModalOpen }) {
  const [internalHistoryModalOpen, setInternalHistoryModalOpen] = useState(false);
  const isHistoryModalOpen = externalHistoryModalOpen !== undefined ? externalHistoryModalOpen : internalHistoryModalOpen;
  const setIsHistoryModalOpen = externalSetIsHistoryModalOpen || setInternalHistoryModalOpen;

  // Modal State for Entering / Editing Reason for Delay on a Milestone
  const [delayReasonModalItem, setDelayReasonModalItem] = useState(null);

  // Modal State for Viewing Full Saved Record Milestone Details & Remarks
  const [viewSavedRecordModal, setViewSavedRecordModal] = useState(null);

  // Fetch assigned patient details by assignment_date via reusable React Query hook
  const [assignedPatientDateFilter, setAssignedPatientDateFilter] = useState(() => new Date().toISOString().split('T')[0]);
  const { assignedPatients = [] } = useAssignedPatientsFormatted(assignedPatientDateFilter);

  // Fetch dynamic questions for LEST module from therapy_question_master
  const { data: dbQuestions = [] } = useQuestionsByModuleName('LEST');

  // Fetch saved LEST scale assessments from backend table therapy_lest_scale
  const [historyDateFilter, setHistoryDateFilter] = useState('');
  const { data: dbLestAssessments = [], refetch: refetchLestDb } = useLestAssessmentsByDate(historyDateFilter, historyDateFilter);
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  // Tab State: 0 = Graph Chart, 1 = Submissions History
  const [activeSubTab, setActiveSubTab] = useState(0);

  // Form State
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [showAgeLine, setShowAgeLine] = useState(false);

  // Zoom & Fullscreen State
  const [zoomScale, setZoomScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);


  // Doctor / Physician Employee list for examiner dropdown (matching Developmental Assessment Form)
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

  const lestItems = useMemo(() => {
    // 0-3 Years Items (33 items)
    const sub1Master = LEST_ITEMS_MASTER.map((item) => {
      const match = (dbQuestions || []).find(q => {
        const subSlno = q.quest_submodslno;
        const rawSubName = (q.quest_submod_name || '').trim();
        const isSub1 = String(subSlno) === '21' || String(subSlno) === '1' || String(subSlno) === '501' || rawSubName.includes('0-3') || rawSubName.includes('0 to 3');
        if (!isSub1) return false;
        if (q.quest_desc) {
          const cleanDesc = q.quest_desc.toLowerCase().replace(/^[\d.\s]+/, '').replace(/[^a-z0-9]/g, '');
          const cleanName = item.name.toLowerCase().replace(/^[\d.\s]+/, '').replace(/[^a-z0-9]/g, '');
          if (cleanDesc.includes(cleanName) || cleanName.includes(cleanDesc)) return true;
        }
        if (q.quest_slno >= 31 && q.quest_slno <= 63) {
          return (q.quest_slno - 30) === item.id;
        }
        return false;
      });

      return {
        id: match?.quest_slno || item.id,
        name: match?.quest_desc || item.name,
        submoduleName: '0-3 Years (0 to 36 Months)',
        quest_submodslno: match?.quest_submodslno || 21,
        start: item.start,
        end: item.end
      };
    });

    // 3-6 Years Items (31 items)
    const sub2Master = LEST_3_6_GRAPH_ITEMS.map((item) => {
      const match = (dbQuestions || []).find(q => {
        const subSlno = q.quest_submodslno;
        const rawSubName = (q.quest_submod_name || '').trim();
        const isSub2 = String(subSlno) === '28' || String(subSlno) === '2' || String(subSlno) === '502' || rawSubName.includes('3-6') || rawSubName.includes('3 to 6');
        if (!isSub2) return false;
        if (q.quest_desc) {
          const cleanDesc = q.quest_desc.toLowerCase().replace(/^[\d.\s]+/, '').replace(/[^a-z0-9]/g, '');
          const cleanName = item.name.toLowerCase().replace(/^[\d.\s]+/, '').replace(/[^a-z0-9]/g, '');
          if (cleanDesc.includes(cleanName) || cleanName.includes(cleanDesc)) return true;
        }
        return false;
      });

      return {
        id: match?.quest_slno || (100 + item.id),
        name: match?.quest_desc || item.name,
        submoduleName: '3-6 Years (36 to 72 Months)',
        quest_submodslno: match?.quest_submodslno || 28,
        start: item.start,
        end: item.end
      };
    });

    return [...sub1Master, ...sub2Master];
  }, [dbQuestions]);

  const handleZoomIn = () => setZoomScale(prev => Math.min(+(prev + 0.25).toFixed(2), 3.0));
  const handleZoomOut = () => setZoomScale(prev => Math.max(+(prev - 0.25).toFixed(2), 0.5));
  const handleResetZoom = () => setZoomScale(1);

  // Extract submodules dynamically from dbQuestions (therapy_question_submodule_master / therapy_question_master)
  const submoduleList = useMemo(() => {
    if (!dbQuestions || dbQuestions.length === 0) {
      return [
        { id: '21', slno: 21, name: '0-3 Years (0 to 36 Months)', isSub2: false, minMonth: 0, maxMonth: 36, ticks: Array.from({ length: 37 }, (_, i) => i) },
        { id: '28', slno: 28, name: '3-6 Years (36 to 72 Months)', isSub2: true, minMonth: 36, maxMonth: 72, ticks: Array.from({ length: 37 }, (_, i) => 36 + i) }
      ];
    }

    const map = new Map();
    dbQuestions.forEach((q) => {
      const subSlno = q.quest_submodslno || 21;
      const rawName = (q.quest_submod_name || '').trim();
      const isSub2 = String(subSlno) === '28' || String(subSlno) === '502' || String(subSlno) === '2' || rawName.includes('3-6') || rawName.includes('3 to 6') || rawName.includes('36');
      const key = String(subSlno);
      const displayName = rawName || (isSub2 ? '3-6 Years (36 to 72 Months)' : '0-3 Years (0 to 36 Months)');

      if (!map.has(key)) {
        map.set(key, {
          id: key,
          slno: subSlno,
          name: displayName,
          isSub2,
          minMonth: isSub2 ? 36 : 0,
          maxMonth: isSub2 ? 72 : 36,
          ticks: isSub2 ? Array.from({ length: 37 }, (_, i) => 36 + i) : Array.from({ length: 37 }, (_, i) => i)
        });
      }
    });

    // Ensure both 0-3 and 3-6 are always in the list
    if (!Array.from(map.values()).some(s => !s.isSub2)) {
      map.set('21', { id: '21', slno: 21, name: '0-3 Years (0 to 36 Months)', isSub2: false, minMonth: 0, maxMonth: 36, ticks: Array.from({ length: 37 }, (_, i) => i) });
    }
    if (!Array.from(map.values()).some(s => s.isSub2)) {
      map.set('28', { id: '28', slno: 28, name: '3-6 Years (36 to 72 Months)', isSub2: true, minMonth: 36, maxMonth: 72, ticks: Array.from({ length: 37 }, (_, i) => 36 + i) });
    }

    return Array.from(map.values());
  }, [dbQuestions]);

  // Selected Submodule State
  const [selectedSubmoduleKey, setSelectedSubmoduleKey] = useState('');

  // Active Submodule Config (falls back to first available submodule)
  const activeSubmoduleConfig = useMemo(() => {
    if (selectedSubmoduleKey) {
      const found = submoduleList.find(s =>
        String(s.id) === String(selectedSubmoduleKey) ||
        (s.isSub2 && (selectedSubmoduleKey === '3-6' || selectedSubmoduleKey === '28' || selectedSubmoduleKey === '2' || selectedSubmoduleKey === '502')) ||
        (!s.isSub2 && (selectedSubmoduleKey === '0-3' || selectedSubmoduleKey === '21' || selectedSubmoduleKey === '1' || selectedSubmoduleKey === '501'))
      );
      if (found) return found;
    }
    return submoduleList[0] || {
      id: '21', slno: 21, name: '0-3 Years (0 to 36 Months)', isSub2: false, minMonth: 0, maxMonth: 36, ticks: Array.from({ length: 37 }, (_, i) => i)
    };
  }, [submoduleList, selectedSubmoduleKey]);

  // Filtered Questions strictly belonging to selected submodule
  const filteredLestItems = useMemo(() => {
    const isSub2 = activeSubmoduleConfig.isSub2;
    const activeSlno = activeSubmoduleConfig.slno;
    return lestItems.filter(item => {
      if (item.quest_submodslno && activeSlno) {
        if (String(item.quest_submodslno) === String(activeSlno)) return true;
        if (isSub2 && (String(item.quest_submodslno) === '28' || String(item.quest_submodslno) === '2' || String(item.quest_submodslno) === '502')) return true;
        if (!isSub2 && (String(item.quest_submodslno) === '21' || String(item.quest_submodslno) === '1' || String(item.quest_submodslno) === '501')) return true;
      }
      if (isSub2) {
        return item.start >= 36 || (item.submoduleName || '').includes('3-6');
      }
      return item.start < 36 || (item.submoduleName || '').includes('0-3');
    });
  }, [lestItems, activeSubmoduleConfig]);

  // Items ordered from top down to bottom matching exact paper sheet layout
  const displayItemsReversed = useMemo(() => {
    return [...filteredLestItems].reverse();
  }, [filteredLestItems]);

  // Search Filters
  const [historySearchQuery, setHistorySearchQuery] = useState('');

  // Percentage coordinate calculations:
  // For 0-3 Years (0 to 36 Months): continuous 0 to 36 months (left: (m / 36) * 100%)
  // For 3-6 Years (36 to 72 Months): continuous 36 to 72 months (left: ((m - 36) / 36) * 100%)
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

  // Select only the milestones that strictly fall within the entered Age (Months) as Normal ('P').
  // For example, if entered age is 12m, only milestones applicable within the first 12m (Items 1 to 12)
  // are preselected as Normal. Remaining milestones up to 36m remain unchanged (unassessed).
  // Milestones explicitly marked as Delayed ('F') or Refused ('R') by the therapist are preserved.
  const selectMilestonesForAge = (ageVal, existingScores = {}) => {
    const ageNum = Number(ageVal);
    if (!ageNum || isNaN(ageNum) || ageNum <= 0) return existingScores;

    const newScores = { ...existingScores };

    lestItems.forEach(item => {
      const isApplicable = isMilestoneApplicableForAge(item, ageNum);
      if (isApplicable) {
        // If explicitly marked as Delayed or Refused by therapist, keep it!
        // Otherwise, mark as Normal ('P')
        if (newScores[item.id] === 'F') {
          newScores[item.id] = 'F';
        } else if (newScores[item.id] === 'R') {
          newScores[item.id] = 'R';
        } else {
          newScores[item.id] = 'P';
        }
      } else {
        // Beyond entered age: clear auto 'P', leaving unchanged
        if (newScores[item.id] === 'P') {
          delete newScores[item.id];
        }
      }
    });

    return newScores;
  };

  // Handle therapist changing Age (Months): draws line and auto-selects corresponding milestones within the age
  const handleAgeMonthsChange = (newAge) => {
    const ageNum = Number(newAge);
    setForm(prev => {
      const updatedScores = (ageNum > 0)
        ? selectMilestonesForAge(newAge, prev.scores)
        : prev.scores;

      return {
        ...prev,
        ageMonths: newAge,
        ageYears: ageNum > 0 ? Math.floor(ageNum / 12) : prev.ageYears,
        scores: updatedScores
      };
    });

    if (ageNum > 0) {
      setShowAgeLine(true);
      if (ageNum > 36) {
        const sub36 = submoduleList.find(s => s.isSub2 || String(s.slno) === '28' || String(s.id) === '28' || String(s.slno) === '502' || String(s.id) === '502');
        if (sub36) setSelectedSubmoduleKey(String(sub36.id));
      } else {
        const sub03 = submoduleList.find(s => !s.isSub2 || String(s.slno) === '21' || String(s.id) === '21' || String(s.slno) === '501' || String(s.id) === '501' || String(s.id) === '0-3');
        if (sub03) setSelectedSubmoduleKey(String(sub03.id));
      }
    }
  };

  // Toggle item score:
  // For milestones applicable to the entered age, clicking toggles between Delayed ('F') and Normal ('P').
  // For milestones outside the entered age, cycles None -> F -> P -> R -> None.
  const handleToggleItemScore = (itemId) => {
    const ageNum = Number(form.ageMonths);
    const item = lestItems.find(it => it.id === itemId);
    const isApplicable = item && ageNum > 0 && isMilestoneApplicableForAge(item, ageNum);

    setForm(prev => {
      const current = prev.scores[itemId];
      let next;

      if (isApplicable) {
        // Within entered age: Normal ('P') is default.
        // Therapist only needs to select delayed milestones:
        // If 'F', toggle back to 'P' (Normal); otherwise mark as 'F' (Delayed)
        if (current === 'F') {
          next = 'P';
        } else {
          next = 'F';
        }
      } else {
        // Milestone outside entered age:
        if (!current) next = 'F';
        else if (current === 'F') next = 'P';
        else if (current === 'P') next = 'R';
        else if (current === 'R') next = '';
      }

      const updated = { ...prev.scores };
      if (next) updated[itemId] = next;
      else delete updated[itemId];

      // If milestone is now marked as Delayed ('F'), open facility to enter reason for delay
      if (next === 'F' && item) {
        setDelayReasonModalItem(item);
      }

      return { ...prev, scores: updated };
    });
  };

  // Open modal explicitly to add or edit reason for delay
  const handleOpenDelayReasonModal = (e, item) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!item) return;
    setDelayReasonModalItem(item);
  };

  // Save reason for delay from modal
  const handleSaveDelayReason = (item, reason) => {
    if (!item) return;
    const itemId = item.id;
    const trimmed = (reason || '').trim();
    setForm(prev => ({
      ...prev,
      delayReasons: {
        ...prev.delayReasons,
        [itemId]: trimmed
      }
    }));
    setDelayReasonModalItem(null);
    succesNofity(trimmed ? `Saved delay reason for: ${item.name}` : `Delay reason updated.`);
  };

  // Handle direct inline typing of delay reason (e.g. from Delayed Milestones list)
  const handleDelayReasonChange = (itemId, val) => {
    setForm(prev => ({
      ...prev,
      delayReasons: {
        ...prev.delayReasons,
        [itemId]: val
      }
    }));
  };

  const handleSelectPatientFromSearch = (patientId, passedTarget) => {
    const target = passedTarget || (assignedPatients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId));
    if (target) {
      const demo = extractPatientDemographics(target);
      const appropriate = getAppropriateAssessmentAge({
        dob: demo.dob,
        edd: demo.edd,
        ageYears: demo.ageYears,
        ageMonths: demo.ageMonths,
        assessmentDate: form.date
      });

      const resolvedAge = appropriate.totalMonths || demo.totalAgeMonths || demo.ageMonths || '';
      const autoScores = selectMilestonesForAge(resolvedAge, {});

      setForm(prev => {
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
          name: demo.name,
          mrdNo: demo.mrdNo,
          dob: demo.dob,
          edd: demo.edd,
          gender: demo.gender,
          ageYears: demo.ageYears,
          ageMonths: resolvedAge,
          informant: demo.informant,
          scores: autoScores,
          examinerName: initialExaminer,
          em_id: initialEmId
        };
      });
      setShowAgeLine(Boolean(resolvedAge));

      if (Number(resolvedAge) > 36) {
        const sub36 = submoduleList.find(s => s.isSub2 || String(s.slno) === '28' || String(s.id) === '28' || String(s.slno) === '502' || String(s.id) === '502');
        if (sub36) setSelectedSubmoduleKey(String(sub36.id));
      } else {
        const sub03 = submoduleList.find(s => !s.isSub2 || String(s.slno) === '21' || String(s.id) === '21' || String(s.slno) === '501' || String(s.id) === '501' || String(s.id) === '0-3');
        if (sub03) setSelectedSubmoduleKey(String(sub03.id));
      }

      succesNofity(`Loaded LEST details for ${demo.name}. Age line drawn at ${resolvedAge}m with applicable milestones selected.`);
    }
  };

  const handleInputChange = (field, val) => {
    setForm(prev => ({ ...prev, [field]: val }));
  };

  const handleCalculateResult = () => {
    const ageNum = Number(form.ageMonths) || 0;
    const currentScores = ageNum > 0 ? selectMilestonesForAge(ageNum, form.scores) : form.scores;
    const values = Object.values(currentScores);
    const delays = values.filter(v => v === 'F').length;

    let res = 'Normal Language Development';
    if (delays >= 3) res = 'Significant Speech & Language Delay';
    else if (delays >= 1) res = 'Mild Language Lag';

    setForm(prev => ({ ...prev, scores: currentScores, testResult: res }));
    succesNofity(`Scored: ${res} (${delays} item delays detected)`);
  };

  const handleReset = () => {
    setForm(INITIAL_FORM_STATE);
    setSelectedPatientId('');
    setShowAgeLine(false);
    succesNofity("LEST Chart Form reset successfully.");
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;
    if (!form.name || !form.mrdNo) {
      warningNofity("Please select a child patient and verify MRD Number before saving LEST form.");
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

    if (!form.remarks || !form.remarks.trim()) {
      warningNofity("Clinical Impression & Referral Notes is mandatory before saving LEST form.");
      return;
    }

    if (!form.examinerName && !form.em_id) {
      warningNofity("Examiner / Physician Name is mandatory before saving LEST form.");
      return;
    }

    const ageNum = Number(form.ageMonths) || 0;

    // Automatically mark all other milestones within the entered age (in months) as Normal ('P'),
    // except for the milestones explicitly marked as Delayed ('F') or Refused ('R').
    // Milestones beyond the entered age remain unassessed (0 / unchanged).
    const resolvedScores = { ...form.scores };
    if (ageNum > 0) {
      lestItems.forEach(item => {
        const isApplicable = isMilestoneApplicableForAge(item, ageNum);
        if (isApplicable) {
          if (resolvedScores[item.id] === 'F') {
            resolvedScores[item.id] = 'F';
          } else if (resolvedScores[item.id] === 'R') {
            resolvedScores[item.id] = 'R';
          } else {
            resolvedScores[item.id] = 'P';
          }
        }
      });
    }

    const questSubmodSlno = activeSubmoduleConfig?.slno || lestItems[0]?.quest_submodslno || dbQuestions[0]?.quest_submodslno || 1;
    const numericScores = {};
    Object.entries(resolvedScores).forEach(([itemId, scoreStr]) => {
      numericScores[itemId] = SCORE_TEXT_TO_NUMERIC[scoreStr] || 0;
    });

    const delays = Object.values(resolvedScores).filter(v => v === 'F').length;

    let testResult = 'Normal Language Development';
    if (delays >= 3) testResult = 'Significant Speech & Language Delay';
    else if (delays >= 1) testResult = 'Mild Language Lag';

    const questionDetails = lestItems.map(item => ({
      quest_slno: item.id,
      quest_submodslno: item.quest_submodslno || questSubmodSlno,
      scores: SCORE_TEXT_TO_NUMERIC[resolvedScores[item.id]] || 0,
      delay_reason: resolvedScores[item.id] === 'F' ? (form.delayReasons?.[item.id] || '') : ''
    }));

    const payload = {
      ...form,
      pt_no: form.mrdNo,
      assignment_id: form.assignment_id || undefined,
      quest_submodslno: questSubmodSlno,
      questionDetails: questionDetails,
      delayReasons: form.delayReasons,
      chronological_age_months: ageNum,
      language_age_months: ageNum,
      scores: delays,
      numericScores: numericScores,
      language_delay_flag: delays > 0 ? 1 : 0,
      interpretation: testResult,
      assessed_by: form.examinerName,
      examiner_name: form.examinerName,
      em_id: form.em_id,
      examiner_signature: form.signature,
      assessment_date: form.date,
      submittedAt: new Date().toISOString(),
      created_by: EmpauthId(),
      edited_by: EmpauthId()
    };

    try {
      setIsSubmitting(true);
      const res = await saveLestAssessmentApi(payload);
      if (res && (res.success === 1 || res.status === 1)) {
        refetchLestDb();
        succesNofity(res.message || "Saved LEST assessment successfully to database!");
      } else {
        errorNofity(res?.message || "Failed to save LEST assessment to database.");
        return;
      }
    } catch (err) {
      console.error("Backend DB insert error:", err?.message);
      errorNofity(err.response?.data?.message || err.message || "Failed to save LEST assessment to database.");
      return;
    } finally {
      setIsSubmitting(false);
    }

    setForm(INITIAL_FORM_STATE);
    setSelectedPatientId('');
    setActiveSubTab(1);
  };

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleDownloadPdf = async (customRecord = null) => {
    try {
      setIsGeneratingPdf(true);
      const targetForm = customRecord || form;
      const totalPassed = Object.values(targetForm.scores || {}).filter(v => v === 'P').length;
      await exportAndDownloadPdf(
        <LestPdfDocument
          demo={targetForm}
          items={lestItems}
          scores={targetForm.scores}
          delayReasons={targetForm.delayReasons || {}}
          totalPassed={totalPassed}
          testResult={targetForm.testResult}
          remarks={targetForm.remarks}
          examinerName={targetForm.examinerName}
          signature={targetForm.signature}
        />,
        `LEST_Report_${(targetForm.name || 'Patient').replace(/\s+/g, '_')}_${targetForm.date || targetForm.assessment_date}.pdf`
      );
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const filteredHistory = useMemo(() => {
    let records = (dbLestAssessments || []).map(r => {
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

      return {
        id: `lest_db_${r.lest_id}`,
        lest_id: r.lest_id,
        name: r.ptc_ptname || `Patient (${r.pt_no || r.mrd_no})`,
        mrdNo: r.mrd_no || r.pt_no || 'MRD-N/A',
        dob: r.ptd_dob ? new Date(r.ptd_dob).toISOString().split('T')[0] : '',
        edd: r.edd ? new Date(r.edd).toISOString().split('T')[0] : '',
        date: r.assessment_date ? new Date(r.assessment_date).toISOString().split('T')[0] : (r.created_date ? new Date(r.created_date).toISOString().split('T')[0] : ''),
        ageMonths: r.chronological_age_months || r.language_age_months || '',
        gender: r.ptc_sex || '',
        quest_submodslno: r.quest_submodslno || '-',
        scores: itemScoresMap,
        delayReasons: delayReasonsMap,
        totalScore: r.scores || 0,
        details: r.details || [],
        testResult: r.interpretation || (r.language_delay_flag === 1 ? 'Significant Speech & Language Delay' : 'Normal Language Development'),
        remarks: r.remarks || '',
        examinerName: r.assessed_by || '',
        signature: r.examiner_signature || '',
        assignment_id: r.assignment_id
      };
    });

    if (historySearchQuery) {
      const q = historySearchQuery.toLowerCase();
      records = records.filter(item =>
        (item.name && item.name.toLowerCase().includes(q)) ||
        (item.mrdNo && item.mrdNo.toLowerCase().includes(q)) ||
        (item.date && item.date.includes(q))
      );
    }

    if (historyDateFilter) {
      records = records.filter(item => item.date === historyDateFilter);
    }

    return records;
  }, [dbLestAssessments, historySearchQuery, historyDateFilter]);

  const handleLoadRecordToGraph = (rec) => {
    const ageNum = Number(rec.ageMonths) || 0;
    setForm({
      assignment_id: rec.assignment_id || null,
      dev_id: rec.dev_id || null,
      name: rec.name || '',
      mrdNo: rec.mrdNo || '',
      dob: rec.dob || '',
      edd: rec.edd || '',
      date: rec.date || new Date().toISOString().split('T')[0],
      ageMonths: rec.ageMonths || '',
      ageYears: Math.floor(ageNum / 12),
      gender: rec.gender || '',
      informant: rec.informant || '',
      scores: rec.scores || {},
      delayReasons: rec.delayReasons || {},
      testResult: rec.testResult || '',
      remarks: rec.remarks || '',
      examinerName: rec.examinerName || '',
      em_id: rec.em_id || null,
      signature: rec.signature || ''
    });
    setShowAgeLine(Boolean(ageNum > 0));
    if (ageNum > 36) {
      const sub36 = submoduleList.find(s => s.isSub2 || String(s.slno) === '28' || String(s.id) === '28' || String(s.slno) === '502' || String(s.id) === '502');
      if (sub36) setSelectedSubmoduleKey(String(sub36.id));
    } else {
      const sub03 = submoduleList.find(s => !s.isSub2 || String(s.slno) === '21' || String(s.id) === '21' || String(s.slno) === '501' || String(s.id) === '501' || String(s.id) === '0-3');
      if (sub03) setSelectedSubmoduleKey(String(sub03.id));
    }
    setActiveSubTab(0);
    succesNofity(`Loaded ${rec.name}'s LEST graph chart from database!`);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pb: 4 }}>

      {/* Top Header & Navigation Tabs */}
      <Box sx={{ display: 'flex', justifyContent: "space-between", alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography level="h3" sx={{ fontWeight: 900, color: '#0F766E' }}>
          LEST Assessment & Graph Chart
        </Typography>

        <Tabs
          value={activeSubTab}
          onChange={(e, val) => setActiveSubTab(val)}
          sx={{ bgcolor: 'transparent' }}
        >
          <TabList sx={{ bgcolor: 'background.level1', p: 0.5, borderRadius: 'lg' }}>
            <Tab disableIndicator variant={activeSubTab === 0 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'md', fontWeight: 600 }}>
              <Edit sx={{ mr: 0.5, fontSize: 18 }} /> LEST Scale Graph Paper
            </Tab>
            <Tab disableIndicator variant={activeSubTab === 1 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'md', fontWeight: 600 }}>
              <History sx={{ mr: 0.5, fontSize: 18 }} /> Saved Submissions ({dbLestAssessments?.length || 0})
            </Tab>
          </TabList>
        </Tabs>
      </Box>

      <Divider />

      {activeSubTab === 0 ? (
        /* ==================== CREATE LEST GRAPH VIEW ==================== */
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

          {/* Section 1: Demographics Intake */}
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'sm' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography level="title-md" startDecorator={<Person color="primary" />} sx={{ fontWeight: 800 }}>
                1. Child Intake Information
              </Typography>
              <Button
                size="sm"
                variant="soft"
                color="warning"
                startDecorator={<History />}
                onClick={() => setIsHistoryModalOpen(true)}
                sx={{ fontWeight: 800, borderRadius: 'md' }}
              >
                Previous Visit History ({dbLestAssessments?.length || 0})
              </Button>
            </Box>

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
                    sx={{ borderRadius: 'md' }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={3}>
                <FormControl required>
                  <FormLabel>MRD Number</FormLabel>
                  <Input
                    placeholder="Enter MRD number (e.g. P-00F148)"
                    value={form.mrdNo}
                    onChange={e => handleInputChange('mrdNo', e.target.value)}
                    sx={{ borderRadius: 'md' }}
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
                <FormControl required>
                  <FormLabel>Assessment Date</FormLabel>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={e => {
                      const newDate = e.target.value;
                      handleInputChange('date', newDate);
                      if (form.dob || form.edd) {
                        const appropriate = getAppropriateAssessmentAge({
                          dob: form.dob,
                          edd: form.edd,
                          ageYears: form.ageYears,
                          ageMonths: form.ageMonths,
                          assessmentDate: newDate
                        });
                        if (appropriate.totalMonths) {
                          handleAgeMonthsChange(appropriate.totalMonths);
                        }
                      }
                    }}
                    sx={{ borderRadius: 'md' }}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={2}>
                <FormControl>
                  <FormLabel>Age (Months)</FormLabel>
                  <Input
                    type="number"
                    placeholder="e.g. 18"
                    value={form.ageMonths}
                    onChange={e => handleAgeMonthsChange(e.target.value)}
                    endDecorator="mos"
                    sx={{ borderRadius: 'md', fontWeight: 800 }}
                  />
                </FormControl>
              </Grid>
            </Grid>
          </Card>

          {/* Section 2: THE VISUAL STEPPED LEST GRAPH */}
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'md', overflowX: 'auto' }}>

            {/* Submodule Filter Chips */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5, flexWrap: 'wrap', p: 2, bgcolor: 'background.level1', borderRadius: 'xl', border: '1px solid', borderColor: 'divider' }}>
              <Typography level="title-sm" sx={{ fontWeight: 900, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                🗣️ LEST Submodules:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                {submoduleList.map((sub) => {
                  const isSelected = String(activeSubmoduleConfig.id) === String(sub.id);
                  const count = lestItems.filter(item => {
                    if (item.quest_submodslno && sub.slno) return String(item.quest_submodslno) === String(sub.slno);
                    if (sub.isSub2) return item.start >= 36;
                    return item.start < 36;
                  }).length;

                  return (
                    <Chip
                      key={sub.id}
                      variant={isSelected ? 'solid' : 'outlined'}
                      color={isSelected ? 'primary' : 'neutral'}
                      size="lg"
                      onClick={() => setSelectedSubmoduleKey(sub.id)}
                      sx={{
                        cursor: 'pointer',
                        fontWeight: 800,
                        px: 2,
                        py: 0.8,
                        fontSize: '0.9rem',
                        transition: 'all 0.2s',
                        boxShadow: isSelected ? 'md' : 'none'
                      }}
                    >
                      {sub.name} ({count} Questions)
                    </Chip>
                  );
                })}
              </Box>
            </Box>

            {/* Toolbar */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography level="title-md" sx={{ fontWeight: 900, color: '#0F766E' }}>
                  LANGUAGE EVALUATION SCALE TRIVANDRUM GRAPH ({activeSubmoduleConfig.name.toUpperCase()})
                </Typography>
                {showAgeLine && form.ageMonths ? (
                  <Chip color="danger" variant="solid" size="sm">
                    Vertical Age Line: {form.ageMonths} Months
                  </Chip>
                ) : (
                  <Chip color="neutral" variant="soft" size="sm">
                    No Line Drawn
                  </Chip>
                )}
              </Box>

              {/* Controls */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', gap: 1, fontSize: '0.75rem', alignItems: 'center', bgcolor: 'background.level1', p: 0.8, borderRadius: 'md' }}>
                  <span style={{ color: '#000', fontWeight: 'bold' }}>Legend:</span>
                  <Chip size="sm" sx={{ bgcolor: '#334155', color: '#fff' }}>Bar = Unassessed (0)</Chip>
                  <Chip size="sm" sx={{ bgcolor: '#10B981', color: '#fff' }}>P = Normal (1)</Chip>
                  <Chip size="sm" sx={{ bgcolor: '#EF4444', color: '#fff' }}>F = Delayed (2)</Chip>
                  <Chip size="sm" sx={{ bgcolor: '#F59E0B', color: '#fff' }}>R = Refused (3)</Chip>
                </Box>

                {/* Zoom Controls */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: 'background.level1', p: 0.5, borderRadius: 'md' }}>
                  <IconButton size="sm" variant="outlined" color="neutral" onClick={handleZoomOut} disabled={zoomScale <= 0.5} title="Zoom Out">
                    <ZoomOut sx={{ fontSize: 16 }} />
                  </IconButton>
                  <Typography level="body-xs" sx={{ fontWeight: 800, px: 0.6, minWidth: '38px', textAlign: 'center', fontSize: '11px' }}>
                    {Math.round(zoomScale * 100)}%
                  </Typography>
                  <IconButton size="sm" variant="outlined" color="neutral" onClick={handleZoomIn} disabled={zoomScale >= 3.0} title="Zoom In">
                    <ZoomIn sx={{ fontSize: 16 }} />
                  </IconButton>
                  {zoomScale !== 1 && (
                    <IconButton size="sm" variant="soft" color="warning" onClick={handleResetZoom} title="Reset Zoom (100%)">
                      <RestartAlt sx={{ fontSize: 16 }} />
                    </IconButton>
                  )}
                </Box>

                <Button
                  size="sm"
                  variant={showAgeLine ? 'solid' : 'outlined'}
                  color={showAgeLine ? 'danger' : 'neutral'}
                  onClick={() => {
                    if (!showAgeLine && !form.ageMonths) {
                      alert("Please enter child's age in months first.");
                      return;
                    }
                    const nextShow = !showAgeLine;
                    setShowAgeLine(nextShow);
                    if (nextShow && form.ageMonths) {
                      setForm(prev => ({
                        ...prev,
                        scores: selectMilestonesForAge(form.ageMonths, prev.scores)
                      }));
                    }
                  }}
                >
                  {showAgeLine ? `Hide Age Line (${form.ageMonths}m)` : '+ Draw Age Line'}
                </Button>

                <Button size="sm" variant="soft" color="neutral" startDecorator={<RotateLeft />} onClick={handleReset}>
                  Reset Graph
                </Button>

                <Button
                  size="sm"
                  variant="solid"
                  color="warning"
                  startDecorator={<History />}
                  onClick={() => setIsHistoryModalOpen(true)}
                  sx={{ fontWeight: 800, background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)', '&:hover': { background: 'linear-gradient(135deg, #D97706 0%, #B45309 100%)' } }}
                >
                  Visit History Modal
                </Button>

                <Button
                  size="sm"
                  variant="solid"
                  color="primary"
                  startDecorator={<Fullscreen />}
                  onClick={() => setIsFullscreen(true)}
                  sx={{ fontWeight: 800, bgcolor: '#0F766E', '&:hover': { bgcolor: '#0D9488' } }}
                >
                  Full Screen View
                </Button>
              </Box>
            </Box>

            <Typography level="body-xs" color="neutral" sx={{ mb: 2 }}>
              💡 Milestones falling within <b>{form.ageMonths ? `${form.ageMonths} months` : 'entered age'}</b> are preselected as <b>Normal (Green)</b>. Remaining milestones up to 36 months remain unchanged and displayed. Click any milestone bar to mark it <b>Delayed (Red)</b>.
            </Typography>

            {/* THE GRAPH GRID CONTAINER WITH ZOOM & PANNING */}
            <Box sx={{ width: '100%', overflow: 'auto', maxHeight: zoomScale > 1.0 ? '750px' : 'auto' }}>
              <div style={{ width: `${zoomScale * 100}%`, minWidth: '980px', transition: 'width 0.2s ease-in-out' }}>
                <Box sx={{ position: 'relative', border: '1px solid', borderColor: 'neutral.outlinedBorder', borderRadius: 'md', bgcolor: 'background.surface', p: 2 }}>

                  {/* TOP GRAPH HEADER TITLE */}
                  <Box sx={{ border: '1.5px solid #0F172A', borderBottom: 'none', py: 0.8, textAlign: 'center', bgcolor: '#E2E8F0' }}>
                    <Typography level="title-md" sx={{ fontWeight: 900, color: '#0F172A', letterSpacing: '2px' }}>
                      {activeSubmoduleConfig.name.toUpperCase()}
                    </Typography>
                  </Box>

                  {/* MAIN CHART PLOTTING FRAME (Enclosed with border, exactly 0 to 36 months) */}
                  <Box sx={{ position: 'relative', border: '1.5px solid #0F172A', bgcolor: '#FFFFFF', width: '100%' }}>

                    {/* VERTICAL AGE GRID LINES (1 to 35; 0 and 36 are the frame borders) */}
                    <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, pointerEvents: 'none' }}>
                      {activeSubmoduleConfig.ticks.map((m) => {
                        if (m === activeSubmoduleConfig.minMonth || m === activeSubmoduleConfig.maxMonth) return null;
                        return (
                          <Box
                            key={`grid_${m}`}
                            sx={{
                              position: 'absolute',
                              left: `${getAgePct(m)}%`,
                              top: 0,
                              bottom: 0,
                              borderLeft: '1px solid #CBD5E1',
                              zIndex: 1
                            }}
                          />
                        );
                      })}
                    </Box>

                    {/* RED VERTICAL AGE LINE OVERLAY */}
                    {showAgeLine && form.ageMonths && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: -6,
                          bottom: -6,
                          left: `${getAgePct(form.ageMonths)}%`,
                          width: '3px',
                          bgcolor: '#DC2626',
                          zIndex: 25,
                          pointerEvents: 'none',
                          boxShadow: '0 0 8px rgba(220, 38, 38, 0.6)'
                        }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            top: -14,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            bgcolor: '#DC2626',
                            color: '#fff',
                            px: 0.8,
                            py: 0.2,
                            borderRadius: 'xs',
                            fontSize: '0.65rem',
                            fontWeight: 900,
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {form.ageMonths}m Line
                        </Box>
                      </Box>
                    )}

                    {/* DIAGONALLY STEPPED MILESTONE BARS CONTAINER */}
                    <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 0.4, py: 1, width: '100%', zIndex: 2 }}>
                      {displayItemsReversed.map((item) => {
                        const score = form.scores[item.id];
                        const leftPct = getItemLeftPct(item);
                        const rightPct = getItemRightPct(item);
                        const widthPct = Math.max(rightPct - leftPct, 0.5);
                        const isSub2 = activeSubmoduleConfig.isSub2;
                        // In LEST 3-6 years paper chart, items 1-14 have text to the right of the bar;
                        // items 15-31 have text to the left of the bar.
                        // In 0-3 years, text is on left when leftPct >= 50.
                        const isRightSide = isSub2 ? (item.start >= 47 || leftPct >= 35) : leftPct >= 50;

                        let barBg = isSub2 ? '#FDA4AF' : '#334155';
                        let textColor = isSub2 ? '#881337' : '#FFFFFF';
                        let borderStyle = isSub2 ? '1px solid #E11D48' : '1px solid #1E293B';

                        if (score === 'P') {
                          barBg = '#10B981';
                          borderStyle = '1px solid #059669';
                          textColor = '#FFFFFF';
                        } else if (score === 'F') {
                          barBg = '#EF4444';
                          borderStyle = '1px solid #DC2626';
                          textColor = '#FFFFFF';
                        } else if (score === 'R') {
                          barBg = '#F59E0B';
                          borderStyle = '1px solid #D97706';
                          textColor = '#FFFFFF';
                        }

                        const delayReason = form.delayReasons?.[item.id];

                        return (
                          <Box
                            key={item.id}
                            onClick={() => handleToggleItemScore(item.id)}
                            title={`${item.name} (${item.start}–${item.end}m). Status: ${score === 'P' ? 'Normal (P)' : score === 'F' ? `Delayed (F)${delayReason ? ` [Reason: ${delayReason}]` : ' [Click to enter reason]'}` : score === 'R' ? 'Refused (R)' : 'Unassessed'}. Click to toggle.`}
                            sx={{
                              position: 'relative',
                              height: 20,
                              display: 'flex',
                              alignItems: 'center',
                              cursor: 'pointer',
                              userSelect: 'none',
                              '&:hover .milestone-bar': {
                                filter: 'brightness(1.15)',
                                transform: 'scaleY(1.15)',
                                zIndex: 20
                              }
                            }}
                          >
                            {/* THE COLORED MILESTONE BAR */}
                            <Box
                              className="milestone-bar"
                              sx={{
                                position: 'absolute',
                                left: `${leftPct}%`,
                                width: `${widthPct}%`,
                                height: 18,
                                bgcolor: barBg,
                                border: borderStyle,
                                borderRadius: '2px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                                transition: 'all 0.15s ease',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 5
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

                            {/* HIGH-CONTRAST TEXT LABEL BESIDE THE BAR */}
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
                                  color: score === 'F' ? '#991B1B' : '#0F172A',
                                  bgcolor: score === 'F' ? 'rgba(254, 242, 242, 0.96)' : 'rgba(255, 255, 255, 0.95)',
                                  backdropFilter: 'blur(4px)',
                                  px: 0.8,
                                  py: 0.15,
                                  borderRadius: '4px',
                                  whiteSpace: 'nowrap',
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                                  border: score === 'F' ? '1px solid #F87171' : '1px solid #CBD5E1',
                                  lineHeight: 1.2,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 0.5
                                }}
                              >
                                <span>{item.name}</span>
                                {score === 'F' && (
                                  <Chip size="sm" color="danger" variant="solid" sx={{ fontSize: '0.62rem', height: 16, px: 0.5 }}>
                                    Delayed
                                  </Chip>
                                )}
                                {score === 'F' && delayReason && (
                                  <Chip size="sm" color="warning" variant="soft" sx={{ fontSize: '0.62rem', height: 16, px: 0.5 }} title={`Reason: ${delayReason}`}>
                                    💬 {delayReason.length > 20 ? delayReason.substring(0, 18) + '...' : delayReason}
                                  </Chip>
                                )}
                                {score === 'F' && (
                                  <Box
                                    component="span"
                                    onClick={(e) => handleOpenDelayReasonModal(e, item)}
                                    sx={{
                                      cursor: 'pointer',
                                      pointerEvents: 'auto',
                                      fontSize: '0.7rem',
                                      px: 0.4,
                                      py: 0.1,
                                      borderRadius: 'xs',
                                      bgcolor: 'rgba(239, 68, 68, 0.12)',
                                      color: '#B91C1C',
                                      fontWeight: 700,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 0.2,
                                      '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.25)' }
                                    }}
                                    title="Click to enter / edit reason for delay"
                                  >
                                    ✏️ Reason
                                  </Box>
                                )}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>

                  {/* BOTTOM X-AXIS: AGE IN MONTHS */}
                  <Box sx={{ position: 'relative', height: 48, border: '1.5px solid #0F172A', borderTop: 'none', bgcolor: 'background.level1', pt: 0.5, width: '100%' }}>

                    {/* MONTH TICK MARKS AND NUMBERS (0 to 36) */}
                    <Box sx={{ position: 'relative', height: 24, width: '100%' }}>
                      {activeSubmoduleConfig.ticks.map((m) => (
                        <Box
                          key={`tick_m_${m}`}
                          sx={{
                            position: 'absolute',
                            left: `${getAgePct(m)}%`,
                            top: 0,
                            transform: 'translateX(-50%)',
                            textAlign: 'center'
                          }}
                        >
                          <Box sx={{ width: 1, height: 6, bgcolor: '#0F172A', mx: 'auto' }} />
                          <Typography level="body-xs" sx={{ fontSize: '0.65rem', fontWeight: 900, color: 'text.primary', lineHeight: 1, mt: '2px' }}>
                            {m}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    {/* CENTERED "AGE IN MONTHS" LABEL AFTER THE COUNT */}
                    <Typography
                      level="body-xs"
                      sx={{
                        textAlign: 'center',
                        fontWeight: 900,
                        color: 'text.primary',
                        letterSpacing: '2px',
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        mt: 0.5
                      }}
                    >
                      AGE IN MONTHS
                    </Typography>
                  </Box>

                </Box>
              </div>
            </Box>

            {/* FULL SCREEN VIEW MODAL */}
            <Modal
              open={isFullscreen}
              onClose={() => setIsFullscreen(false)}
              sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: { xs: 1, sm: 2 }, zIndex: 1300 }}
            >
              <ModalDialog
                variant="outlined"
                sx={{
                  width: '96vw',
                  height: '94vh',
                  maxWidth: 'none',
                  maxHeight: 'none',
                  borderRadius: 'xl',
                  p: { xs: 1.5, sm: 2.5 },
                  bgcolor: 'background.surface',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap', gap: 1 }}>
                  <Typography level="title-lg" sx={{ fontWeight: 900, color: '#0F766E', display: 'flex', alignItems: 'center', gap: 1 }}>
                    🗣️ LEST Graph ({activeSubmoduleConfig.name.toUpperCase()}) — Full Screen View
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: 'background.level1', p: 0.5, borderRadius: 'md' }}>
                      <IconButton size="sm" variant="outlined" color="neutral" onClick={handleZoomOut} disabled={zoomScale <= 0.5}>
                        <ZoomOut sx={{ fontSize: 18 }} />
                      </IconButton>
                      <Typography level="body-xs" sx={{ fontWeight: 800, px: 0.8, minWidth: '42px', textAlign: 'center' }}>
                        {Math.round(zoomScale * 100)}%
                      </Typography>
                      <IconButton size="sm" variant="outlined" color="neutral" onClick={handleZoomIn} disabled={zoomScale >= 3.0}>
                        <ZoomIn sx={{ fontSize: 18 }} />
                      </IconButton>
                      <Button size="sm" variant="soft" color="warning" startDecorator={<RestartAlt />} onClick={handleResetZoom}>
                        Reset (100%)
                      </Button>
                    </Box>

                    <Button
                      size="sm"
                      variant={showAgeLine ? 'solid' : 'outlined'}
                      color={showAgeLine ? 'danger' : 'neutral'}
                      onClick={() => {
                        if (!showAgeLine && !form.ageMonths) {
                          alert("Please enter child's age in months first.");
                          return;
                        }
                        const nextShow = !showAgeLine;
                        setShowAgeLine(nextShow);
                        if (nextShow && form.ageMonths) {
                          setForm(prev => ({
                            ...prev,
                            scores: selectMilestonesForAge(form.ageMonths, prev.scores)
                          }));
                        }
                      }}
                    >
                      {showAgeLine ? `Hide Age Line (${form.ageMonths}m)` : '+ Draw Age Line'}
                    </Button>
                    <ModalClose sx={{ position: 'static' }} />
                  </Box>
                </Box>

                <Typography level="body-xs" color="neutral" sx={{ mt: 1, mb: 1 }}>
                  💡 Milestones falling within <b>{form.ageMonths ? `${form.ageMonths} months` : 'entered age'}</b> are preselected as <b>Normal (Green)</b>. Remaining milestones up to 36 months remain unchanged and displayed. Click any milestone bar to mark it <b>Delayed (Red)</b>.
                </Typography>

                <Box sx={{ flex: 1, overflow: 'auto', p: 2, bgcolor: 'background.level1', borderRadius: 'lg', border: '1px solid', borderColor: 'divider' }}>
                  <div style={{ width: `${zoomScale * 100}%`, minWidth: '1000px', transition: 'width 0.2s ease-in-out' }}>
                    <Box sx={{ position: 'relative', border: '1px solid', borderColor: 'neutral.outlinedBorder', borderRadius: 'md', bgcolor: 'background.surface', p: 2 }}>
                      {/* Top Graph Header Title */}
                      <Box sx={{ border: '1.5px solid #0F172A', borderBottom: 'none', py: 0.8, textAlign: 'center', bgcolor: '#E2E8F0' }}>
                        <Typography level="title-md" sx={{ fontWeight: 900, color: '#0F172A', letterSpacing: '2px' }}>
                          {activeSubmoduleConfig.name.toUpperCase()}
                        </Typography>
                      </Box>

                      {/* Main Chart Plotting Frame (Enclosed with border, exactly 0 to 36 months) */}
                      <Box sx={{ position: 'relative', border: '1.5px solid #0F172A', bgcolor: '#FFFFFF', width: '100%' }}>
                        {/* Vertical Age Grid Lines */}
                        <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, pointerEvents: 'none' }}>
                          {activeSubmoduleConfig.ticks.map((m) => {
                            if (m === activeSubmoduleConfig.minMonth || m === activeSubmoduleConfig.maxMonth) return null;
                            return (
                              <Box
                                key={`fs_grid_${m}`}
                                sx={{
                                  position: 'absolute',
                                  left: `${getAgePct(m)}%`,
                                  top: 0,
                                  bottom: 0,
                                  borderLeft: '1px solid #CBD5E1',
                                  zIndex: 1
                                }}
                              />
                            );
                          })}
                        </Box>

                        {/* Red Vertical Age Line */}
                        {showAgeLine && form.ageMonths && (
                          <Box
                            sx={{
                              position: 'absolute',
                              top: -6,
                              bottom: -6,
                              left: `${getAgePct(form.ageMonths)}%`,
                              width: '3px',
                              bgcolor: '#DC2626',
                              zIndex: 25,
                              pointerEvents: 'none',
                              boxShadow: '0 0 8px rgba(220, 38, 38, 0.6)'
                            }}
                          >
                            <Box
                              sx={{
                                position: 'absolute',
                                top: -14,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                bgcolor: '#DC2626',
                                color: '#fff',
                                px: 0.8,
                                py: 0.2,
                                borderRadius: 'xs',
                                fontSize: '0.65rem',
                                fontWeight: 900,
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {form.ageMonths}m Line
                            </Box>
                          </Box>
                        )}

                        {/* Diagonally Stepped Bars */}
                        <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 0.4, py: 1, width: '100%', zIndex: 2 }}>
                          {displayItemsReversed.map((item) => {
                            const score = form.scores[item.id];
                            const leftPct = getItemLeftPct(item);
                            const rightPct = getItemRightPct(item);
                            const widthPct = Math.max(rightPct - leftPct, 0.5);
                            const isSub2 = activeSubmoduleConfig.isSub2;
                            const isRightSide = isSub2 ? (item.start >= 47 || leftPct >= 35) : leftPct >= 50;

                            let barBg = isSub2 ? '#FDA4AF' : '#334155';
                            let textColor = isSub2 ? '#881337' : '#FFFFFF';
                            let borderStyle = isSub2 ? '1px solid #E11D48' : '1px solid #1E293B';

                            if (score === 'P') {
                              barBg = '#10B981';
                              borderStyle = '1px solid #059669';
                              textColor = '#FFFFFF';
                            } else if (score === 'F') {
                              barBg = '#EF4444';
                              borderStyle = '1px solid #DC2626';
                              textColor = '#FFFFFF';
                            } else if (score === 'R') {
                              barBg = '#F59E0B';
                              borderStyle = '1px solid #D97706';
                              textColor = '#FFFFFF';
                            }

                            const delayReason = form.delayReasons?.[item.id];

                            return (
                              <Box
                                key={`fs_${item.id}`}
                                onClick={() => handleToggleItemScore(item.id)}
                                title={`${item.name} (${item.start}–${item.end}m). Status: ${score === 'P' ? 'Normal (P)' : score === 'F' ? `Delayed (F)${delayReason ? ` [Reason: ${delayReason}]` : ' [Click to enter reason]'}` : score === 'R' ? 'Refused (R)' : 'Unassessed'}. Click to toggle.`}
                                sx={{
                                  position: 'relative',
                                  height: 20,
                                  display: 'flex',
                                  alignItems: 'center',
                                  cursor: 'pointer',
                                  userSelect: 'none'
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
                                    zIndex: 5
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
                                      color: score === 'F' ? '#991B1B' : '#0F172A',
                                      bgcolor: score === 'F' ? 'rgba(254, 242, 242, 0.96)' : 'rgba(255, 255, 255, 0.95)',
                                      px: 0.8,
                                      py: 0.15,
                                      borderRadius: '4px',
                                      whiteSpace: 'nowrap',
                                      border: score === 'F' ? '1px solid #F87171' : '1px solid #CBD5E1',
                                      lineHeight: 1.2,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 0.5
                                    }}
                                  >
                                    <span>{item.name}</span>
                                    {score === 'F' && (
                                      <Chip size="sm" color="danger" variant="solid" sx={{ fontSize: '0.62rem', height: 16, px: 0.5 }}>
                                        Delayed
                                      </Chip>
                                    )}
                                    {score === 'F' && delayReason && (
                                      <Chip size="sm" color="warning" variant="soft" sx={{ fontSize: '0.62rem', height: 16, px: 0.5 }} title={`Reason: ${delayReason}`}>
                                        💬 {delayReason.length > 20 ? delayReason.substring(0, 18) + '...' : delayReason}
                                      </Chip>
                                    )}
                                    {score === 'F' && (
                                      <Box
                                        component="span"
                                        onClick={(e) => handleOpenDelayReasonModal(e, item)}
                                        sx={{
                                          cursor: 'pointer',
                                          pointerEvents: 'auto',
                                          fontSize: '0.7rem',
                                          px: 0.4,
                                          py: 0.1,
                                          borderRadius: 'xs',
                                          bgcolor: 'rgba(239, 68, 68, 0.12)',
                                          color: '#B91C1C',
                                          fontWeight: 700,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 0.2,
                                          '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.25)' }
                                        }}
                                        title="Click to enter / edit reason for delay"
                                      >
                                        ✏️ Reason
                                      </Box>
                                    )}
                                  </Typography>
                                </Box>
                              </Box>
                            );
                          })}
                        </Box>
                      </Box>

                      {/* Bottom Ticks */}
                      <Box sx={{ position: 'relative', height: 44, border: '1.5px solid #0F172A', borderTop: 'none', bgcolor: 'background.level1', pt: 0.5, width: '100%' }}>
                        <Box sx={{ position: 'relative', height: 22, width: '100%' }}>
                          {activeSubmoduleConfig.ticks.map((m) => (
                            <Box
                              key={`fs_tick_m_${m}`}
                              sx={{
                                position: 'absolute',
                                left: `${getAgePct(m)}%`,
                                top: 0,
                                transform: 'translateX(-50%)',
                                textAlign: 'center'
                              }}
                            >
                              <Box sx={{ width: 1, height: 6, bgcolor: '#0F172A', mx: 'auto' }} />
                              <Typography level="body-xs" sx={{ fontSize: '0.65rem', fontWeight: 900, color: 'text.primary', lineHeight: 1, mt: '2px' }}>
                                {m}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                        <Typography level="body-xs" sx={{ textAlign: 'center', fontWeight: 900, color: 'text.primary', letterSpacing: '2px', fontSize: '0.7rem', mt: 0.2 }}>
                          AGE IN MONTHS
                        </Typography>
                      </Box>
                    </Box>
                  </div>
                </Box>
              </ModalDialog>
            </Modal>
          </Card>

          {/* Section 2b: Delayed Milestones & Remarks for Delay */}
          {(() => {
            const delayedItems = lestItems.filter(item => form.scores[item.id] === 'F');
            if (delayedItems.length === 0) return null;

            return (
              <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'sm', borderLeft: '5px solid #EF4444', bgcolor: '#FFFBFB' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography level="title-md" sx={{ fontWeight: 800, color: '#DC2626' }}>
                      ⚠️ Delayed Milestones & Reasons for Delay
                    </Typography>
                    <Chip size="sm" color="danger" variant="solid">
                      {delayedItems.length} Delayed Item{delayedItems.length > 1 ? 's' : ''}
                    </Chip>
                  </Box>
                  <Typography level="body-xs" color="neutral">
                    Enter the clinical reason or remark for each delayed milestone below (stored in database)
                  </Typography>
                </Box>

                <Table variant="outlined" sx={{ '& th': { bgcolor: 'background.level1', fontWeight: 700 } }}>
                  <thead>
                    <tr>
                      <th style={{ width: '6%', textAlign: 'center' }}>#</th>
                      <th style={{ width: '34%' }}>Milestone Item</th>
                      <th style={{ width: '15%' }}>Normal Range</th>
                      <th style={{ width: '35%' }}>Reason for Delay / Clinical Remark <span style={{ color: '#DC2626' }}>*</span></th>
                      <th style={{ width: '10%', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {delayedItems.map(item => (
                      <tr key={`delay_card_item_${item.id}`}>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: '#DC2626' }}>{item.id}</td>
                        <td style={{ fontWeight: 600 }}>{item.name}</td>
                        <td><Chip size="sm" variant="soft" color="neutral">{item.start}–{item.end}m</Chip></td>
                        <td>
                          <Input
                            size="sm"
                            placeholder="Enter reason for delay (e.g. no single words yet, expressive lag)..."
                            value={form.delayReasons?.[item.id] || ''}
                            onChange={(e) => handleDelayReasonChange(item.id, e.target.value)}
                            endDecorator={
                              <IconButton
                                size="xs"
                                variant="plain"
                                color="neutral"
                                onClick={(e) => handleOpenDelayReasonModal(e, item)}
                                title="Open full reason dialog with suggestions"
                              >
                                ✏️
                              </IconButton>
                            }
                            sx={{
                              borderRadius: 'md',
                              bgcolor: form.delayReasons?.[item.id] ? '#FEF2F2' : 'background.surface'
                            }}
                          />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <Button
                            size="xs"
                            variant="soft"
                            color="danger"
                            onClick={() => handleToggleItemScore(item.id)}
                            title="Reset milestone status back to Normal"
                          >
                            Mark Normal
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card>
            );
          })()}

          {/* Section 3: Summary & Doctor Sign-off */}
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'sm' }}>
            <Typography level="title-md" startDecorator={<TextSnippet color="primary" />} sx={{ fontWeight: 800, mb: 2 }}>
              3. Assessment Summary & Doctor Sign-off
            </Typography>

            <Box sx={{ p: 2, bgcolor: 'background.level1', borderRadius: 'lg', mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography level="title-sm" sx={{ fontWeight: 800 }}>LEST Language Trajectory Result</Typography>
                <Button size="sm" variant="soft" color="primary" onClick={handleCalculateResult}>
                  Auto Calculate Result
                </Button>
              </Box>
              <FormControl>
                <FormLabel>Developmental Result</FormLabel>
                <Input
                  placeholder="e.g. Normal Language Development / Mild Language Lag / Delay"
                  value={form.testResult}
                  onChange={e => handleInputChange('testResult', e.target.value)}
                  sx={{ borderRadius: 'md', fontWeight: 700 }}
                />
              </FormControl>
            </Box>

            <Grid container spacing={2.5}>
              <Grid xs={12}>
                <FormControl required>
                  <FormLabel sx={{ fontWeight: 700 }}>Clinical Impression & Referral Notes</FormLabel>
                  <Textarea
                    minRows={3}
                    placeholder="Enter speech & auditory clinical impression, delays, or referrals..."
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
                    handleInputChange('em_id', val || null);
                    const docName = selectedEmp?.em_name || '';
                    handleInputChange('examinerName', docName);
                  }}
                  required
                  size="md"
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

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
                variant="solid"
                color="success"
                loading={isSubmitting}
                disabled={isSubmitting}
                startDecorator={<CheckCircle />}
                onClick={handleSubmit}
                sx={{ fontWeight: 700 }}
              >
                Save LEST Chart Form
              </Button>
            </Box>
          </Card>

        </Box>

      ) : (
        /* ==================== SUBMISSIONS HISTORY VIEW ==================== */
        <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Typography level="title-lg" startDecorator={<History color="primary" />} sx={{ fontWeight: 800 }}>
              Saved LEST Chart Records (therapy_lest_scale)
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
                <th>Assessment Date</th>
                <th>Patient Name</th>
                <th>MRD No</th>
                <th>Age</th>
                <th>Submodule SlNo</th>
                <th>Result</th>
                <th>Examiner</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '30px' }}>
                    <Typography level="body-sm" color="neutral">No saved LEST graph records found matching search filters.</Typography>
                  </td>
                </tr>
              ) : (
                filteredHistory.map(rec => (
                  <tr key={rec.id}>
                    <td>{rec.assessment_date || rec.date}</td>
                    <td style={{ fontWeight: 700 }}>{rec.name}</td>
                    <td><Chip size="sm" variant="soft">{rec.mrdNo}</Chip></td>
                    <td>{rec.ageMonths ? `${rec.ageMonths} mos` : '-'}</td>
                    <td><Chip size="sm" color="primary" variant="outlined">{rec.quest_submodslno || '-'}</Chip></td>
                    <td><Chip size="sm" color={rec.testResult?.includes('Lag') || rec.testResult?.includes('Delay') ? 'danger' : 'success'}>{rec.testResult || '-'}</Chip></td>
                    <td>{rec.examinerName || '-'}</td>
                    <td>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                          size="sm"
                          variant="solid"
                          color="primary"
                          startDecorator={<ShowChart />}
                          onClick={() => handleLoadRecordToGraph(rec)}
                        >
                          View Graph Chart
                        </Button>
                        <Button
                          size="sm"
                          variant="outlined"
                          color="neutral"
                          startDecorator={<TextSnippet />}
                          onClick={() => setViewSavedRecordModal(rec)}
                        >
                          Milestones & Remarks
                        </Button>
                      </Box>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card>
      )}

      {/* LEST PREVIOUS VISIT HISTORY MODAL */}
      <LestHistoryModal
        open={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        patientMrd={form.mrdNo}
        patientName={form.name}
        allLestAssessments={dbLestAssessments}
        lestItems={lestItems}
        submoduleList={submoduleList}
        onLoadVisitToForm={handleLoadRecordToGraph}
      />

      {/* MODAL 1: ENTER / EDIT REASON FOR MILESTONE DELAY (Reusable Shared Component) */}
      <MilestoneDelayReasonModal
        open={Boolean(delayReasonModalItem)}
        item={delayReasonModalItem}
        initialReason={delayReasonModalItem ? (form.delayReasons?.[delayReasonModalItem.id] || '') : ''}
        scaleType="LEST"
        onSave={handleSaveDelayReason}
        onClose={() => setDelayReasonModalItem(null)}
      />

      {/* MODAL 2: VIEW SAVED RECORD MILESTONE DETAILS & REMARKS */}
      <Modal
        open={Boolean(viewSavedRecordModal)}
        onClose={() => setViewSavedRecordModal(null)}
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1400, p: 2 }}
      >
        <ModalDialog
          variant="outlined"
          sx={{
            width: '90vw',
            maxWidth: 900,
            maxHeight: '90vh',
            borderRadius: 'xl',
            boxShadow: 'xl',
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {viewSavedRecordModal && (
            <>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Box>
                  <Typography level="title-lg" sx={{ fontWeight: 800, color: '#0F766E' }}>
                    📋 LEST Milestone Assessment Details & Delay Remarks
                  </Typography>
                  <Typography level="body-xs" color="neutral">
                    {viewSavedRecordModal.name} | MRD: {viewSavedRecordModal.mrdNo} | Age: {viewSavedRecordModal.ageMonths}m | Date: {viewSavedRecordModal.date}
                  </Typography>
                </Box>
                <ModalClose sx={{ position: 'static' }} />
              </Box>

              <Box sx={{ flex: 1, overflow: 'auto', my: 2 }}>
                {/* Result banner */}
                <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                  <Chip color={viewSavedRecordModal.testResult?.includes('Delay') || viewSavedRecordModal.testResult?.includes('Lag') ? 'danger' : 'success'} size="md" variant="solid">
                    Result: {viewSavedRecordModal.testResult}
                  </Chip>
                  {viewSavedRecordModal.examinerName && (
                    <Chip variant="soft" color="neutral">
                      Examiner: {viewSavedRecordModal.examinerName}
                    </Chip>
                  )}
                  {viewSavedRecordModal.remarks && (
                    <Box sx={{ width: '100%', p: 1.2, bgcolor: 'background.level1', borderRadius: 'md', borderLeft: '4px solid #0F766E' }}>
                      <Typography level="body-xs"><b>Clinical Notes:</b> {viewSavedRecordModal.remarks}</Typography>
                    </Box>
                  )}
                </Box>

                <Table variant="outlined" sx={{ '& th': { bgcolor: 'background.level1', fontWeight: 700 } }}>
                  <thead>
                    <tr>
                      <th style={{ width: '8%', textAlign: 'center' }}>#</th>
                      <th style={{ width: '38%' }}>Milestone Item</th>
                      <th style={{ width: '14%' }}>Normal Range</th>
                      <th style={{ width: '12%', textAlign: 'center' }}>Status</th>
                      <th style={{ width: '28%' }}>Delay Reason / Clinical Remark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lestItems.map(item => {
                      const sc = viewSavedRecordModal.scores?.[item.id];
                      const reason = viewSavedRecordModal.delayReasons?.[item.id];
                      const isDelayed = sc === 'F';

                      return (
                        <tr
                          key={`saved_item_${item.id}`}
                          style={{
                            backgroundColor: isDelayed ? 'rgba(239, 68, 68, 0.08)' : 'transparent'
                          }}
                        >
                          <td style={{ textAlign: 'center', fontWeight: 700 }}>{item.id}</td>
                          <td style={{ fontWeight: isDelayed ? 700 : 500 }}>{item.name}</td>
                          <td>{item.start}–{item.end}m</td>
                          <td style={{ textAlign: 'center' }}>
                            {sc === 'P' ? (
                              <Chip size="sm" color="success" variant="solid">Normal (P)</Chip>
                            ) : sc === 'F' ? (
                              <Chip size="sm" color="danger" variant="solid">Delayed (F)</Chip>
                            ) : sc === 'R' ? (
                              <Chip size="sm" color="warning" variant="solid">Refused (R)</Chip>
                            ) : (
                              <Typography level="body-xs" color="neutral">—</Typography>
                            )}
                          </td>
                          <td>
                            {isDelayed ? (
                              reason ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <Typography level="body-xs" sx={{ fontWeight: 700, color: '#DC2626' }}>
                                    💬 {reason}
                                  </Typography>
                                </Box>
                              ) : (
                                <Typography level="body-xs" color="neutral" sx={{ fontStyle: 'italic' }}>
                                  No specific reason entered
                                </Typography>
                              )
                            ) : (
                              <Typography level="body-xs" color="neutral">—</Typography>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                <Button
                  size="sm"
                  variant="outlined"
                  color="primary"
                  startDecorator={<Download />}
                  onClick={() => handleDownloadPdf(viewSavedRecordModal)}
                >
                  Export PDF Report
                </Button>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    size="sm"
                    variant="solid"
                    color="primary"
                    startDecorator={<ShowChart />}
                    onClick={() => {
                      handleLoadRecordToGraph(viewSavedRecordModal);
                      setViewSavedRecordModal(null);
                    }}
                  >
                    Load into Graph Paper
                  </Button>
                  <Button
                    size="sm"
                    variant="soft"
                    color="neutral"
                    onClick={() => setViewSavedRecordModal(null)}
                  >
                    Close
                  </Button>
                </Box>
              </Box>
            </>
          )}
        </ModalDialog>
      </Modal>
    </Box>
  );
}
