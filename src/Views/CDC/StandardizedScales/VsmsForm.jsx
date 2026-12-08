import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Button, Input, Grid, Card,
  Table, Chip, Select, Option, Avatar, IconButton,
  FormControl, FormLabel, Tabs, TabList, Tab, Alert, Divider
} from '@mui/joy';
import {
  RotateLeft, Psychology, Check, Close,
  Download, FilterList, Search, Save,
  History, ShowChart, LocalHospital
} from '@mui/icons-material';
import VsmsPdfDocument from './VsmsPdfDocument';
import { useCDC } from '../CDCContext';
import { succesNofity, warningNofity, EmpauthId } from '../../Constant/Constant';
import SelectPatientRecord from '../components/SelectPatientRecord';
import DoctorEmployeeSelect from '../Masters/DoctorEmployeeSelect';
import {
  useQuestionsByModuleName,
  useAssignedPatientsFormatted,
  useVsmsAssessmentsByDate,
  useDoctorEmployees
} from '../../../commonApi/commonApi';
import {
  extractPatientDemographics, isPatientUnder2Years,
  getAppropriateAssessmentAge, validateDobAndEdd
} from '../utils/patientUtils';
import { exportAndDownloadPdf } from '../utils/pdfExportUtils';

// ==========================================
// 1. VSMS 8 DEVELOPMENTAL DOMAINS
// ==========================================
const VSMS_DOMAINS = [
  { code: 'SHG', name: 'Self-Help General', color: '#10B981', desc: 'Eating, dressing, bathing, general self-care' },
  { code: 'SHE', name: 'Self-Help Eating', color: '#3B82F6', desc: 'Drinking, using utensils, table manners' },
  { code: 'SHD', name: 'Self-Help Dressing', color: '#8B5CF6', desc: 'Putting on/removing shoes, buttons, zippers' },
  { code: 'SD', name: 'Self-Direction', color: '#F59E0B', desc: 'Money management, responsibility, autonomy' },
  { code: 'OCC', name: 'Occupation', color: '#EC4899', desc: 'Play, drawing, tool use, household chores' },
  { code: 'COM', name: 'Communication', color: '#06B6D4', desc: 'Sounds, words, writing, telephone, mail' },
  { code: 'LOM', name: 'Locomotion', color: '#6366F1', desc: 'Crawling, walking, stairs, neighborhood' },
  { code: 'SOC', name: 'Socialization', color: '#14B8A6', desc: 'Interactive play, games, group leadership' }
];

// ==========================================
// 2. VSMS 89 STANDARDIZED ITEMS (Malin / Indian Adaptation)
// ==========================================
const VSMS_ITEMS = [
  // Age 0-1 Years (Items 1 - 17)
  { id: 1, ageGroup: '0-1', domain: 'SHG', title: 'Cries / laughs', ageValMo: 2.0 },
  { id: 2, ageGroup: '0-1', domain: 'SHG', title: 'Balances head', ageValMo: 3.0 },
  { id: 3, ageGroup: '0-1', domain: 'SHG', title: 'Grasps object within reach', ageValMo: 4.0 },
  { id: 4, ageGroup: '0-1', domain: 'SOC', title: 'Reaches for familiar persons', ageValMo: 4.0 },
  { id: 5, ageGroup: '0-1', domain: 'LOM', title: 'Rolls turtle (rolls over)', ageValMo: 5.0 },
  { id: 6, ageGroup: '0-1', domain: 'SHG', title: 'Reaches for nearby objects', ageValMo: 5.0 },
  { id: 7, ageGroup: '0-1', domain: 'OCC', title: 'Occupies self unattended', ageValMo: 5.0 },
  { id: 8, ageGroup: '0-1', domain: 'SHG', title: 'Sits unsupported', ageValMo: 6.0 },
  { id: 9, ageGroup: '0-1', domain: 'SHG', title: 'Pulls self upright', ageValMo: 8.0 },
  { id: 10, ageGroup: '0-1', domain: 'COM', title: 'Talks / imitates sounds', ageValMo: 8.0 },
  { id: 11, ageGroup: '0-1', domain: 'SHE', title: 'Drinks from cup with help', ageValMo: 9.0 },
  { id: 12, ageGroup: '0-1', domain: 'LOM', title: 'Moves about floor / crawls', ageValMo: 9.0 },
  { id: 13, ageGroup: '0-1', domain: 'SHG', title: 'Grasps with thumb and finger', ageValMo: 10.0 },
  { id: 14, ageGroup: '0-1', domain: 'SOC', title: 'Demands personal attention', ageValMo: 10.0 },
  { id: 15, ageGroup: '0-1', domain: 'SHG', title: 'Stands alone', ageValMo: 11.0 },
  { id: 16, ageGroup: '0-1', domain: 'SHE', title: 'Does not drool', ageValMo: 11.0 },
  { id: 17, ageGroup: '0-1', domain: 'COM', title: 'Follows simple instructions', ageValMo: 12.0 },

  // Age 1-2 Years (Items 18 - 26)
  { id: 18, ageGroup: '1-2', domain: 'LOM', title: 'Walks about room unattended', ageValMo: 15.0 },
  { id: 19, ageGroup: '1-2', domain: 'OCC', title: 'Marks with pencil or crayon', ageValMo: 16.0 },
  { id: 20, ageGroup: '1-2', domain: 'SHE', title: 'Masticates solid food', ageValMo: 17.0 },
  { id: 21, ageGroup: '1-2', domain: 'SHD', title: 'Pulls off socks / shoes', ageValMo: 18.0 },
  { id: 22, ageGroup: '1-2', domain: 'OCC', title: 'Transfers objects', ageValMo: 19.0 },
  { id: 23, ageGroup: '1-2', domain: 'SHG', title: 'Overcomes simple obstacles', ageValMo: 20.0 },
  { id: 24, ageGroup: '1-2', domain: 'COM', title: 'Fetches or carries familiar objects', ageValMo: 21.0 },
  { id: 25, ageGroup: '1-2', domain: 'SHE', title: 'Drinks from cup unassisted', ageValMo: 22.0 },
  { id: 26, ageGroup: '1-2', domain: 'LOM', title: 'Walks upstairs unassisted', ageValMo: 24.0 },

  // Age 2-3 Years (Items 27 - 34)
  { id: 27, ageGroup: '2-3', domain: 'COM', title: 'Gives names of familiar objects', ageValMo: 26.0 },
  { id: 28, ageGroup: '2-3', domain: 'LOM', title: 'Walks downstairs unassisted', ageValMo: 28.0 },
  { id: 29, ageGroup: '2-3', domain: 'COM', title: 'Uses names of familiar objects', ageValMo: 29.0 },
  { id: 30, ageGroup: '2-3', domain: 'SHE', title: 'Eats with spoon', ageValMo: 30.0 },
  { id: 31, ageGroup: '2-3', domain: 'COM', title: 'Tells experiences / short sentences', ageValMo: 31.0 },
  { id: 32, ageGroup: '2-3', domain: 'SHD', title: 'Removes coat or dress', ageValMo: 32.0 },
  { id: 33, ageGroup: '2-3', domain: 'OCC', title: 'Helps in simple household tasks', ageValMo: 34.0 },
  { id: 34, ageGroup: '2-3', domain: 'SHE', title: 'Gets drink unassisted', ageValMo: 36.0 },

  // Age 3-4 Years (Items 35 - 44)
  { id: 35, ageGroup: '3-4', domain: 'COM', title: 'Relates experiences in sequence', ageValMo: 38.0 },
  { id: 36, ageGroup: '3-4', domain: 'LOM', title: 'Walks downstairs one step per tread', ageValMo: 40.0 },
  { id: 37, ageGroup: '3-4', domain: 'SHG', title: 'Washes hands unaided', ageValMo: 41.0 },
  { id: 38, ageGroup: '3-4', domain: 'SHD', title: 'Buttons coat or dress', ageValMo: 42.0 },
  { id: 39, ageGroup: '3-4', domain: 'OCC', title: 'Helps in small household tasks', ageValMo: 44.0 },
  { id: 40, ageGroup: '3-4', domain: 'SOC', title: 'Performs for others / interactive play', ageValMo: 45.0 },
  { id: 41, ageGroup: '3-4', domain: 'SOC', title: 'Plays with other children / group', ageValMo: 46.0 },
  { id: 42, ageGroup: '3-4', domain: 'OCC', title: 'Cuts with scissors', ageValMo: 47.0 },
  { id: 43, ageGroup: '3-4', domain: 'SHD', title: 'Dresses self except tying', ageValMo: 47.5 },
  { id: 44, ageGroup: '3-4', domain: 'OCC', title: 'Uses pencil for drawing', ageValMo: 48.0 },

  // Age 4-5 Years (Items 45 - 51)
  { id: 45, ageGroup: '4-5', domain: 'LOM', title: 'Uses tricycle / wagon', ageValMo: 50.0 },
  { id: 46, ageGroup: '4-5', domain: 'COM', title: 'Prints simple words', ageValMo: 52.0 },
  { id: 47, ageGroup: '4-5', domain: 'SOC', title: 'Plays simple table games', ageValMo: 54.0 },
  { id: 48, ageGroup: '4-5', domain: 'SD', title: 'Is trusted with money / small purchases', ageValMo: 55.0 },
  { id: 49, ageGroup: '4-5', domain: 'LOM', title: 'Goes about neighborhood unattended', ageValMo: 57.0 },
  { id: 50, ageGroup: '4-5', domain: 'SHD', title: 'Dresses self completely', ageValMo: 59.0 },
  { id: 51, ageGroup: '4-5', domain: 'SHE', title: 'Uses knife for spreading', ageValMo: 60.0 },

  // Age 5-6 Years (Items 52 - 56)
  { id: 52, ageGroup: '5-6', domain: 'SHE', title: 'Uses table knife for cutting', ageValMo: 62.0 },
  { id: 53, ageGroup: '5-6', domain: 'SD', title: 'Disavows literal belief in myths', ageValMo: 65.0 },
  { id: 54, ageGroup: '5-6', domain: 'SOC', title: 'Participates in group play', ageValMo: 67.0 },
  { id: 55, ageGroup: '5-6', domain: 'COM', title: 'Prints simple short words', ageValMo: 70.0 },
  { id: 56, ageGroup: '5-6', domain: 'SD', title: 'Is trusted with care of self/others', ageValMo: 72.0 },

  // Age 6-7 Years (Items 57 - 61)
  { id: 57, ageGroup: '6-7', domain: 'COM', title: 'Uses pencil for writing', ageValMo: 74.0 },
  { id: 58, ageGroup: '6-7', domain: 'SOC', title: 'Plays games requiring skill', ageValMo: 77.0 },
  { id: 59, ageGroup: '6-7', domain: 'SD', title: 'Is trusted with money', ageValMo: 79.0 },
  { id: 60, ageGroup: '6-7', domain: 'LOM', title: 'Goes to school unattended', ageValMo: 82.0 },
  { id: 61, ageGroup: '6-7', domain: 'SD', title: 'Understands clock time', ageValMo: 84.0 },

  // Age 7-8 Years (Items 62 - 65)
  { id: 62, ageGroup: '7-8', domain: 'COM', title: 'Reads on own initiative', ageValMo: 88.0 },
  { id: 63, ageGroup: '7-8', domain: 'SHG', title: 'Bathes self unaided', ageValMo: 90.0 },
  { id: 64, ageGroup: '7-8', domain: 'SHE', title: 'Cares for self at table', ageValMo: 93.0 },
  { id: 65, ageGroup: '7-8', domain: 'LOM', title: 'Goes about downtown unattended', ageValMo: 96.0 },

  // Age 8-9 Years (Items 66 - 70)
  { id: 66, ageGroup: '8-9', domain: 'COM', title: 'Writes simple letters', ageValMo: 99.0 },
  { id: 67, ageGroup: '8-9', domain: 'SD', title: 'Makes independent purchases', ageValMo: 101.0 },
  { id: 68, ageGroup: '8-9', domain: 'SOC', title: 'Responds to commendation', ageValMo: 103.0 },
  { id: 69, ageGroup: '8-9', domain: 'OCC', title: 'Performs small remunerative jobs', ageValMo: 105.0 },
  { id: 70, ageGroup: '8-9', domain: 'OCC', title: 'Employs tools or appliances', ageValMo: 108.0 },

  // Age 9-10 Years (Items 71 - 74)
  { id: 71, ageGroup: '9-10', domain: 'SHD', title: 'Cares for self in dressing/grooming', ageValMo: 111.0 },
  { id: 72, ageGroup: '9-10', domain: 'LOM', title: 'Goes to distant places alone', ageValMo: 115.0 },
  { id: 73, ageGroup: '9-10', domain: 'COM', title: 'Writes routine letters', ageValMo: 118.0 },
  { id: 74, ageGroup: '9-10', domain: 'SOC', title: 'Entertains others', ageValMo: 120.0 },

  // Age 10-11 Years (Items 75 - 77)
  { id: 75, ageGroup: '10-11', domain: 'OCC', title: 'Makes useful articles', ageValMo: 124.0 },
  { id: 76, ageGroup: '10-11', domain: 'SD', title: 'Is left in care of self/home', ageValMo: 128.0 },
  { id: 77, ageGroup: '10-11', domain: 'SD', title: 'Buys own clothing accessories', ageValMo: 132.0 },

  // Age 11-12 Years (Items 78 - 81)
  { id: 78, ageGroup: '11-12', domain: 'COM', title: 'Writes long letters', ageValMo: 136.0 },
  { id: 79, ageGroup: '11-12', domain: 'OCC', title: 'Performs responsible tasks', ageValMo: 139.0 },
  { id: 80, ageGroup: '11-12', domain: 'SHD', title: 'Exercises complete care of clothing', ageValMo: 142.0 },
  { id: 81, ageGroup: '11-12', domain: 'SD', title: 'Goes out unattended in evening', ageValMo: 144.0 },

  // Age 12-15 Years (Items 82 - 89)
  { id: 82, ageGroup: '12-15', domain: 'SD', title: 'Buys own clothing', ageValMo: 150.0 },
  { id: 83, ageGroup: '12-15', domain: 'SOC', title: 'Engages in adolescent group activities', ageValMo: 156.0 },
  { id: 84, ageGroup: '12-15', domain: 'OCC', title: 'Performs routine household work', ageValMo: 162.0 },
  { id: 85, ageGroup: '12-15', domain: 'COM', title: 'Communicates by mail/phone independently', ageValMo: 168.0 },
  { id: 86, ageGroup: '12-15', domain: 'SD', title: 'Systematizes own work', ageValMo: 174.0 },
  { id: 87, ageGroup: '12-15', domain: 'SOC', title: 'Inspires confidence / leadership', ageValMo: 177.0 },
  { id: 88, ageGroup: '12-15', domain: 'SOC', title: 'Promotes progress of group', ageValMo: 179.0 },
  { id: 89, ageGroup: '12-15', domain: 'SD', title: 'Provides for own future / independence', ageValMo: 180.0 }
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
  informant: '',
  em_id: null,
  examinerName: '',
  signature: '',
  assignment_id: null,
  pt_no: ''
};

export default function VsmsForm() {
  const { submittedVsmsAssessments, saveVsmsForm } = useCDC();

  // Navigation sub-tab: 0 = Create Assessment, 1 = Saved Submissions Table
  const [activeSubTab, setActiveSubTab] = useState(0);

  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [activeTab, setActiveTab] = useState('GRID'); // 'GRID' | 'PROFILE' | 'DOMAIN'
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Assignment Date Filter for patient search (via reusable React Query hook)
  const [assignedPatientDateFilter, setAssignedPatientDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const { assignedPatients = [] } = useAssignedPatientsFormatted(assignedPatientDateFilter);

  // Fetch dynamic questions for VSMS module from therapy_question_master
  const { data: dbQuestions = [] } = useQuestionsByModuleName('VSMS');

  const vsmsItems = useMemo(() => {
    if (dbQuestions && dbQuestions.length > 0) {
      return dbQuestions.map((q, idx) => ({
        id: q.quest_slno,
        quest_slno: q.quest_slno,
        quest_submodslno: q.quest_submodslno,
        ageGroup: '0-15',
        domain: q.quest_submod_name ? (q.quest_submod_name.includes('(') ? q.quest_submod_name.split('(')[1].replace(')', '') : q.quest_submod_name) : 'SHG',
        submoduleName: q.quest_submod_name || 'General',
        title: q.quest_desc,
        ageValMo: (idx + 1) * 2.0
      }));
    }
    return VSMS_ITEMS;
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
  const { data: dbVsmsAssessments = [], refetch: refetchVsmsDb } = useVsmsAssessmentsByDate(historyDateFilter, historyDateFilter);

  const allSubmissions = useMemo(() => {
    return (dbVsmsAssessments && dbVsmsAssessments.length > 0) ? dbVsmsAssessments : (submittedVsmsAssessments || []);
  }, [dbVsmsAssessments, submittedVsmsAssessments]);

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
  const [responses, setResponses] = useState(() => {
    const initObj = {};
    vsmsItems.forEach(it => { initObj[it.id] = null; });
    return initObj;
  });

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomainFilter, setSelectedDomainFilter] = useState('ALL');
  const [loadedRecordId, setLoadedRecordId] = useState(null);

  // Handle Search Selection by Child Name or MRD Number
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
          gender: demo.gender,
          chronoAgeMo: calcMonths,
          chronoAgeYrs: calcYears,
          informant: demo.informant || prev.informant || '',
          examinerName: initialExaminer,
          em_id: initialEmId
        };
      });
      succesNofity(`Loaded VSMS details for ${demo.name} (${demo.mrdNo})`);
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
        const valStr = dt.val || dt.response_val;
        if (valStr === 'YES' || valStr === 'Yes' || dt.scores === 1) {
          respMap[itemKey] = true;
        } else if (valStr === 'NO' || valStr === 'No' || dt.scores === 0) {
          respMap[itemKey] = false;
        }
      });
    }

    const ptName = rec.name || rec.pt_name || '';
    const mrd = rec.mrdNo || rec.pt_no || '';
    const matchedDoc = doctorEmpList.find(
      e => e.em_name?.trim().toLowerCase() === (rec.examinerName || rec.assessed_by || '').trim().toLowerCase()
    );

    const chronoYrs = rec.chronoAgeYrs || (rec.chronological_age_years ? Number(rec.chronological_age_years) : 0);
    const chronoMo = rec.chronoAgeMo || (chronoYrs ? Math.round(chronoYrs * 12) : 0);

    setDemo({
      name: ptName,
      mrdNo: mrd,
      pt_no: mrd,
      dob: rec.dob || (rec.ptd_dob ? new Date(rec.ptd_dob).toISOString().split('T')[0] : ''),
      edd: rec.edd ? new Date(rec.edd).toISOString().split('T')[0] : (rec.ptd_edd || ''),
      date: rec.date || rec.assessment_date || new Date().toISOString().split('T')[0],
      gender: rec.gender || rec.ptc_sex || '',
      chronoAgeYrs: chronoYrs,
      chronoAgeMo: chronoMo,
      informant: rec.informant || '',
      examinerName: rec.examinerName || rec.assessed_by || '',
      em_id: rec.em_id || matchedDoc?.em_id || null,
      signature: rec.signature || '',
      assignment_id: rec.assignment_id || null
    });

    setResponses(respMap);
    setLoadedRecordId(rec.vsms_id || rec.id || 'RECORD');
    setActiveSubTab(0);
    succesNofity(`Loaded saved VSMS assessment for ${ptName || mrd || 'Patient'}`);
  };

  // ----------------------------------------------------
  // COMPUTED SCORING ENGINE (VSMS Social Age & Quotient)
  // ----------------------------------------------------
  const scoring = useMemo(() => {
    let totalScore = 0;
    let basalScore = 0;
    let maxContinuousBasal = 0;

    // Count passed items
    vsmsItems.forEach(it => {
      if (responses[it.id] === true) {
        totalScore += 1;
      }
    });

    // Compute Basal level (highest item up to which ALL items are passed)
    for (let i = 1; i <= 89; i++) {
      if (responses[i] === true) {
        maxContinuousBasal = i;
      } else if (responses[i] === false) {
        break;
      }
    }
    basalScore = maxContinuousBasal;

    // Social Age (SA) estimation based on raw score
    let socialAgeMo = 0;
    if (totalScore <= 17) {
      socialAgeMo = Math.round((totalScore / 17) * 12 * 10) / 10;
    } else if (totalScore <= 26) {
      socialAgeMo = Math.round((12 + ((totalScore - 17) / 9) * 12) * 10) / 10;
    } else if (totalScore <= 34) {
      socialAgeMo = Math.round((24 + ((totalScore - 26) / 8) * 12) * 10) / 10;
    } else if (totalScore <= 44) {
      socialAgeMo = Math.round((36 + ((totalScore - 34) / 10) * 12) * 10) / 10;
    } else if (totalScore <= 51) {
      socialAgeMo = Math.round((48 + ((totalScore - 44) / 7) * 12) * 10) / 10;
    } else if (totalScore <= 56) {
      socialAgeMo = Math.round((60 + ((totalScore - 51) / 5) * 12) * 10) / 10;
    } else if (totalScore <= 61) {
      socialAgeMo = Math.round((72 + ((totalScore - 56) / 5) * 12) * 10) / 10;
    } else if (totalScore <= 65) {
      socialAgeMo = Math.round((84 + ((totalScore - 61) / 4) * 12) * 10) / 10;
    } else if (totalScore <= 70) {
      socialAgeMo = Math.round((96 + ((totalScore - 65) / 5) * 12) * 10) / 10;
    } else if (totalScore <= 74) {
      socialAgeMo = Math.round((108 + ((totalScore - 70) / 4) * 12) * 10) / 10;
    } else if (totalScore <= 77) {
      socialAgeMo = Math.round((120 + ((totalScore - 74) / 3) * 12) * 10) / 10;
    } else if (totalScore <= 81) {
      socialAgeMo = Math.round((132 + ((totalScore - 77) / 4) * 12) * 10) / 10;
    } else {
      socialAgeMo = Math.round((144 + ((totalScore - 81) / 8) * 36) * 10) / 10;
    }

    const saYears = Math.floor(socialAgeMo / 12);
    const saMonthsRem = Math.round((socialAgeMo % 12) * 10) / 10;

    // Social Quotient (SQ %)
    const chronoMo = demo.chronoAgeMo > 0 ? demo.chronoAgeMo : (demo.chronoAgeYrs ? demo.chronoAgeYrs * 12 : 1);
    const sq = Math.round((socialAgeMo / chronoMo) * 100 * 10) / 10;

    // Clinical Interpretation Category
    let category = 'Average Social Maturity';
    let color = '#10B981';

    if (sq >= 120) {
      category = 'Superior Social Maturity';
      color = '#059669';
    } else if (sq >= 90) {
      category = 'Normal / Average Social Maturity';
      color = '#10B981';
    } else if (sq >= 80) {
      category = 'Dull Normal / Borderline';
      color = '#F59E0B';
    } else if (sq >= 70) {
      category = 'Mild Social Delay';
      color = '#F97316';
    } else if (sq >= 50) {
      category = 'Moderate Social Delay';
      color = '#EF4444';
    } else if (sq >= 35) {
      category = 'Severe Social Delay';
      color = '#DC2626';
    } else {
      category = 'Profound Social Delay';
      color = '#991B1B';
    }

    return {
      totalScore,
      basalScore,
      socialAgeMo,
      saYears,
      saMonthsRem,
      sq,
      category,
      color
    };
  }, [responses, demo.chronoAgeMo, demo.chronoAgeYrs, vsmsItems]);

  // Domain Profile Calculation
  const profile = useMemo(() => {
    const res = {};
    VSMS_DOMAINS.forEach(dom => {
      const domItems = VSMS_ITEMS.filter(it => it.domain === dom.code);
      const passed = domItems.filter(it => responses[it.id] === true).length;
      const total = domItems.length;
      const ratio = total > 0 ? passed / total : 0;
      const domSaMo = Math.round(scoring.socialAgeMo * ratio * 10) / 10;
      const chronoMo = demo.chronoAgeMo > 0 ? demo.chronoAgeMo : (demo.chronoAgeYrs ? demo.chronoAgeYrs * 12 : 1);
      const domSq = Math.round((domSaMo / chronoMo) * 100 * 10) / 10;

      res[dom.code] = {
        passed,
        total,
        saMo: domSaMo,
        sq: domSq
      };
    });
    return res;
  }, [responses, scoring.socialAgeMo, demo.chronoAgeMo, demo.chronoAgeYrs]);

  // Toggle item tick status
  const handleToggleItem = (itemId, targetVal) => {
    setResponses(prev => ({
      ...prev,
      [itemId]: prev[itemId] === targetVal ? null : targetVal
    }));
  };

  // Quick Action Buttons
  const handlePassAllUntil = (maxId) => {
    const updated = { ...responses };
    vsmsItems.forEach((it, idx) => {
      if (idx < maxId) updated[it.id] = true;
    });
    setResponses(updated);
    succesNofity(`Marked items up to #${maxId} as Passed!`);
  };

  const handleReset = () => {
    const resetObj = {};
    vsmsItems.forEach(it => { resetObj[it.id] = null; });
    setResponses(resetObj);
    setSelectedPatientId('');
    setDemo(INITIAL_DEMO_STATE);
    setLoadedRecordId(null);
    succesNofity("VSMS Form reset successfully.");
  };

  // PDF Generation
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      await exportAndDownloadPdf(
        <VsmsPdfDocument
          demo={demo}
          responses={responses}
          scoring={scoring}
          items={vsmsItems}
          domains={VSMS_DOMAINS}
          profile={profile}
        />,
        `VSMS_Record_Sheet_${(demo.name || 'Patient').replace(/\s+/g, '_')}_${demo.date}.pdf`,
        { successMessage: 'VSMS Record Sheet PDF generated!' }
      );
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Save / Insert Assessment Submission
  const handleSubmitSave = async () => {
    if (isSubmitting) return;
    if (!demo.name || !demo.mrdNo) {
      warningNofity("Please select a child patient and verify MRD Number before saving.");
      return;
    }

    const questionDetails = vsmsItems.map(item => {
      const val = responses[item.id];
      return {
        id: item.id,
        quest_slno: item.quest_slno || item.id,
        quest_submodslno: item.quest_submodslno || null,
        val: val === true ? 'YES' : (val === false ? 'NO' : ''),
        response_val: val === true ? 'YES' : (val === false ? 'NO' : ''),
        scores: val === true ? 1 : 0
      };
    });

    if (!demo.name || !demo.mrdNo) {
      warningNofity("Please select a child patient and verify MRD Number before saving VSMS form.");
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

    if (!demo.examinerName && !demo.em_id) {
      warningNofity("Examiner / Doctor is mandatory before saving VSMS form.");
      return;
    }

    const payload = {
      ...demo,
      assignment_id: demo.assignment_id,
      pt_no: demo.pt_no || demo.mrdNo,
      mrdNo: demo.mrdNo,
      assessment_date: demo.date || new Date().toISOString().split('T')[0],
      chronological_age_years: demo.chronoAgeYrs || (demo.chronoAgeMo ? demo.chronoAgeMo / 12 : 0),
      social_age_sa: scoring.socialAgeMo,
      totalScore: scoring.totalScore,
      basalScore: scoring.basalScore,
      sq: scoring.sq,
      category: scoring.category,
      responses,
      questionDetails,
      em_id: demo.em_id,
      examinerName: demo.examinerName,
      signature: demo.signature,
      created_by: EmpauthId(),
      edited_by: EmpauthId()
    };

    try {
      setIsSubmitting(true);
      await saveVsmsForm(payload);
      if (refetchVsmsDb) refetchVsmsDb();
      handleReset();
    } catch (err) {
      console.error("Error saving VSMS assessment:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Group items by Submodule / Category for Record Sheet Grid View
  const ageBrackets = useMemo(() => {
    const submodMap = {};
    vsmsItems.forEach(it => {
      const key = it.submoduleName || it.domain || 'General';
      if (!submodMap[key]) submodMap[key] = [];
      submodMap[key].push(it);
    });
    return Object.keys(submodMap).map(key => ({
      label: key,
      min: 1,
      max: submodMap[key].length,
      items: submodMap[key]
    }));
  }, [vsmsItems]);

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
            background: 'linear-gradient(135deg, #334155 0%, #475569 50%, #0F172A 100%)',
            boxShadow: 'md',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 }, mb: 0.25 }}>
                <Avatar variant="solid" color="primary" sx={{ bgcolor: '#3B82F6', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 } }}>
                  <Psychology sx={{ fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 } }} />
                </Avatar>
                <Typography level="h4" sx={{ color: '#ffffff', fontWeight: 800, letterSpacing: 0.2, fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' } }}>
                  Vineland Social Maturity Scale (VSMS)
                </Typography>
              </Box>
            </Box>

            {/* Preset Buttons & Global Actions */}
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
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
                startDecorator={<Download />}
                loading={isGeneratingPdf}
                onClick={handleDownloadPdf}
                sx={{ fontWeight: 700, borderRadius: 'lg' }}
              >
                Download PDF Report
              </Button>
            </Box>
          </Box>
        </Card>
      </Box>

      {/* NAVIGATION SUB-TABS: 0 = Create Assessment, 1 = View Inserted Data */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Tabs
          value={activeSubTab}
          onChange={(e, val) => setActiveSubTab(val)}
          sx={{ bgcolor: 'transparent' }}
        >
          <TabList variant="soft" color="primary" sx={{ p: 0.5, borderRadius: 'lg' }}>
            <Tab value={0} startDecorator={<Psychology />}>
              1. VSMS Record Sheet Form
            </Tab>
            <Tab value={1} startDecorator={<History />}>
              2. Saved Submissions ({allSubmissions.length})
            </Tab>
          </TabList>
        </Tabs>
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
                  📋 Viewing Stored VSMS Assessment Form (Record #{loadedRecordId})
                </Typography>
                <Typography level="body-xs">
                  Loaded responses and evaluation for <b>{demo.name || demo.mrdNo}</b>. You can review, update, or re-save the form.
                </Typography>
              </Box>
            </Alert>
          )}

          {/* 2. DEMOGRAPHICS INPUT FORM WITH DATE-FILTERED PATIENT SEARCH */}
          <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm', bgcolor: 'background.surface' }}>
            <Typography level="title-md" startDecorator={<LocalHospital color="primary" />} sx={{ fontWeight: 800, mb: 2 }}>
              Patient Demographics & Record Meta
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
                    placeholder="Patient Full Name"
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={3}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>MRD Number</FormLabel>
                  <Input
                    size="sm"
                    value={demo.mrdNo}
                    onChange={e => setDemo({ ...demo, mrdNo: e.target.value })}
                    placeholder="MRD No"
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

              <Grid xs={12} sm={6} md={2}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Date of Birth</FormLabel>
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
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Chrono Age (Months)</FormLabel>
                  <Input
                    type="number"
                    size="sm"
                    value={demo.chronoAgeMo}
                    onChange={e => setDemo({ ...demo, chronoAgeMo: parseFloat(e.target.value) || 0, chronoAgeYrs: (parseFloat(e.target.value) || 0) / 12 })}
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={3}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Exam Date</FormLabel>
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

              <Grid xs={12} sm={6} md={3}>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Informant</FormLabel>
                  <Input
                    size="sm"
                    value={demo.informant}
                    onChange={e => setDemo({ ...demo, informant: e.target.value })}
                    placeholder="e.g. Mother / Father"
                  />
                </FormControl>
              </Grid>

              <Grid xs={12} sm={6} md={3}>
                <DoctorEmployeeSelect
                  label="Examiner / Doctor"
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
                  size="sm"
                />
              </Grid>
            </Grid>
          </Card>

          {/* 3. SCORING SUMMARY & CLINICAL PROFILE BANNER */}
          <Grid container spacing={2}>
            {/* Total Score & Basal Card */}
            <Grid xs={12} md={4}>
              <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', bgcolor: 'background.surface', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <Typography level="body-xs" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}>
                  Total VSMS Raw Score
                </Typography>
                <Typography level="h1" sx={{ fontWeight: 800, color: 'primary.plainColor', my: 1 }}>
                  {scoring.totalScore} <Typography level="title-md" color="neutral">/ 89</Typography>
                </Typography>
                <Chip size="sm" variant="soft" color="primary" sx={{ fontWeight: 600 }}>
                  Basal Score (B): {scoring.basalScore} items
                </Chip>
              </Card>
            </Grid>

            {/* Social Age (SA) Card */}
            <Grid xs={12} md={4}>
              <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', bgcolor: 'background.surface', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <Typography level="body-xs" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}>
                  Computed Social Age (SA)
                </Typography>
                <Typography level="h1" sx={{ fontWeight: 800, color: '#3B82F6', my: 1 }}>
                  {scoring.saYears}y {scoring.saMonthsRem}m
                </Typography>
                <Typography level="body-xs" color="neutral">
                  Total SA: {scoring.socialAgeMo} months (vs Chrono Age {demo.chronoAgeMo || 0} mo)
                </Typography>
              </Card>
            </Grid>

            {/* Social Quotient (SQ) Card */}
            <Grid xs={12} md={4}>
              <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', bgcolor: 'background.surface', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <Typography level="body-xs" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}>
                  Social Quotient (SQ)
                </Typography>
                <Typography level="h1" sx={{ fontWeight: 800, color: scoring.color, my: 1 }}>
                  {scoring.sq}%
                </Typography>
                <Chip size="md" variant="solid" sx={{ bgcolor: scoring.color, color: '#fff', fontWeight: 700 }}>
                  {scoring.category}
                </Chip>
              </Card>
            </Grid>
          </Grid>

          {/* 4. VIEW SELECTOR & FILTERS */}
          <Card variant="outlined" sx={{ p: 2, borderRadius: 'xl', bgcolor: 'background.surface' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              {/* View Tabs */}
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="sm"
                  variant={activeTab === 'GRID' ? 'solid' : 'plain'}
                  color="primary"
                  onClick={() => setActiveTab('GRID')}
                  sx={{ fontWeight: 650, borderRadius: 'md' }}
                >
                  📋 Record Sheet Grid View
                </Button>
                <Button
                  size="sm"
                  variant={activeTab === 'PROFILE' ? 'solid' : 'plain'}
                  color="primary"
                  onClick={() => setActiveTab('PROFILE')}
                  sx={{ fontWeight: 650, borderRadius: 'md' }}
                >
                  📊 Social Maturity Profile
                </Button>
                <Button
                  size="sm"
                  variant={activeTab === 'DOMAIN' ? 'solid' : 'plain'}
                  color="primary"
                  onClick={() => setActiveTab('DOMAIN')}
                  sx={{ fontWeight: 650, borderRadius: 'md' }}
                >
                  🎯 Domain-wise Breakdown
                </Button>
              </Box>

              {/* Search & Domain Filter */}
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
                <Input
                  size="sm"
                  placeholder="Search item title or #..."
                  startDecorator={<Search />}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  sx={{ width: 220, borderRadius: 'md' }}
                />

                <Select
                  size="sm"
                  value={selectedDomainFilter}
                  onChange={(e, val) => setSelectedDomainFilter(val)}
                  startDecorator={<FilterList />}
                  sx={{ width: 190, borderRadius: 'md' }}
                >
                  <Option value="ALL">All 8 Domains</Option>
                  {VSMS_DOMAINS.map(d => (
                    <Option key={d.code} value={d.code}>{d.code} - {d.name}</Option>
                  ))}
                </Select>
              </Box>
            </Box>
          </Card>

          {/* 5. TAB CONTENT 1: PHYSICAL RECORD SHEET GRID VIEW */}
          {activeTab === 'GRID' && (
            <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography level="title-md" sx={{ fontWeight: 700 }}>
                  VSMS Standardized 89-Item Record Sheet (Matching Paper Layout)
                </Typography>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="xs" variant="soft" color="success" onClick={() => handlePassAllUntil(17)}>Pass 0-1 Yr</Button>
                  <Button size="xs" variant="soft" color="success" onClick={() => handlePassAllUntil(26)}>Pass 0-2 Yrs</Button>
                  <Button size="xs" variant="soft" color="success" onClick={() => handlePassAllUntil(34)}>Pass 0-3 Yrs</Button>
                </Box>
              </Box>

              <Grid container spacing={2}>
                {ageBrackets.map((bracket) => {
                  const bItems = bracket.items.filter(it => {
                    const matchesSearch = it.title.toLowerCase().includes(searchQuery.toLowerCase()) || it.id.toString().includes(searchQuery);
                    const matchesDomain = selectedDomainFilter === 'ALL' || it.domain === selectedDomainFilter;
                    return matchesSearch && matchesDomain;
                  });

                  if (bItems.length === 0) return null;

                  return (
                    <Grid key={bracket.label} xs={12} sm={6} md={4} lg={3}>
                      <Card
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          borderRadius: 'lg',
                          bgcolor: 'background.level1',
                          height: '100%',
                          borderColor: 'rgba(0,0,0,0.08)'
                        }}
                      >
                        {/* Age Group Header */}
                        <Box sx={{ p: 1, bgcolor: '#1E293B', color: '#fff', borderRadius: 'md', mb: 1, textAlign: 'center' }}>
                          <Typography level="title-sm" sx={{ color: '#fff', fontWeight: 700 }}>
                            {bracket.label}
                          </Typography>
                        </Box>

                        {/* Items List */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                          {bItems?.map((item) => {
                            const status = responses[item.id];
                            const domMeta = VSMS_DOMAINS.find(d => d.code === item.domain) || {};

                            return (
                              <Box
                                key={item.id}
                                sx={{
                                  p: 1,
                                  borderRadius: 'md',
                                  bgcolor: status === true ? 'rgba(16, 185, 129, 0.08)' : status === false ? 'rgba(239, 68, 68, 0.08)' : 'background.surface',
                                  border: status === true ? '1px solid #10B981' : status === false ? '1px solid #EF4444' : '1px solid rgba(0,0,0,0.06)',
                                  display: 'flex',
                                  justify: 'space-between',
                                  alignItems: 'center',
                                  gap: 1,
                                  transition: 'all 0.15s ease'
                                }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, overflow: 'hidden' }}>
                                  <Typography level="body-xs" sx={{ fontWeight: 800, width: 22, color: 'text.tertiary' }}>
                                    #{item.id}
                                  </Typography>
                                  <Box sx={{ flex: 1, overflow: 'hidden' }}>
                                    <Typography level="body-xs" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}>
                                      {item.title}
                                    </Typography>
                                    <Chip size="xs" variant="plain" sx={{ color: domMeta.color || '#666', fontSize: '0.65rem', p: 0 }}>
                                      {item.domain}
                                    </Chip>
                                  </Box>
                                </Box>

                                {/* Pass / Fail Toggle Buttons */}
                                <Box sx={{ display: 'flex', gap: 0.5 }}>
                                  <IconButton
                                    size="xs"
                                    variant={status === true ? 'solid' : 'outlined'}
                                    color={status === true ? 'success' : 'neutral'}
                                    onClick={() => handleToggleItem(item.id, true)}
                                    sx={{ minWidth: 26, height: 26 }}
                                  >
                                    <Check sx={{ fontSize: 14 }} />
                                  </IconButton>
                                  <IconButton
                                    size="xs"
                                    variant={status === false ? 'solid' : 'outlined'}
                                    color={status === false ? 'danger' : 'neutral'}
                                    onClick={() => handleToggleItem(item.id, false)}
                                    sx={{ minWidth: 26, height: 26 }}
                                  >
                                    <Close sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Box>
                              </Box>
                            );
                          })}
                        </Box>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Card>
          )}

          {/* 6. TAB CONTENT 2: SOCIAL MATURITY PROFILE TABLE */}
          {activeTab === 'PROFILE' && (
            <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface' }}>
              <Typography level="title-md" sx={{ fontWeight: 700, mb: 2 }}>
                Social Maturity Profile (Domain-wise Analysis)
              </Typography>

              <Table borderAxis="bothBetween" hoverRow sx={{ borderRadius: 'lg', overflow: 'hidden' }}>
                <thead>
                  <tr style={{ backgroundColor: '#1E293B' }}>
                    <th style={{ color: '#fff', width: '30%' }}>Domain</th>
                    <th style={{ color: '#fff', width: '12%', textAlign: 'center' }}>Code</th>
                    <th style={{ color: '#fff', width: '18%', textAlign: 'center' }}>Passed / Total</th>
                    <th style={{ color: '#fff', width: '20%', textAlign: 'center' }}>Domain SA</th>
                    <th style={{ color: '#fff', width: '20%', textAlign: 'center' }}>Domain SQ</th>
                  </tr>
                </thead>
                <tbody>
                  {VSMS_DOMAINS.map((dom) => {
                    const prof = profile[dom.code];
                    const saYrs = Math.floor(prof.saMo / 12);
                    const saRem = (prof.saMo % 12).toFixed(1);

                    return (
                      <tr key={dom.code}>
                        <td>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: dom.color }} />
                            <Typography level="body-sm" sx={{ fontWeight: 650 }}>{dom.name}</Typography>
                          </Box>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <Chip size="sm" variant="soft" sx={{ bgcolor: dom.color + '20', color: dom.color, fontWeight: 700 }}>
                            {dom.code}
                          </Chip>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>
                          {prof.passed} / {prof.total}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: '#3B82F6' }}>
                          {saYrs}y {saRem}m ({prof.saMo} mo)
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 800, color: scoring.color }}>
                          {prof.sq}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card>
          )}

          {/* 7. TAB CONTENT 3: DOMAIN-WISE BREAKDOWN VIEW */}
          {activeTab === 'DOMAIN' && (
            <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', bgcolor: 'background.surface' }}>
              <Typography level="title-md" sx={{ fontWeight: 700, mb: 2 }}>
                Domain-wise Items Overview
              </Typography>

              <Grid container spacing={3}>
                {VSMS_DOMAINS.map((dom) => {
                  const domItems = VSMS_ITEMS.filter(it => it.domain === dom.code);
                  const prof = profile[dom.code];

                  return (
                    <Grid key={dom.code} xs={12} md={6}>
                      <Card variant="outlined" sx={{ p: 2, borderRadius: 'lg', borderLeft: `4px solid ${dom.color}` }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                          <Typography level="title-sm" sx={{ fontWeight: 700, color: dom.color }}>
                            {dom.name} ({dom.code})
                          </Typography>
                          <Chip size="sm" variant="soft" color="primary">
                            {prof.passed} / {prof.total} Passed
                          </Chip>
                        </Box>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                          {domItems.map(item => {
                            const st = responses[item.id];
                            return (
                              <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 0.8, borderRadius: 'md', bgcolor: 'background.level1' }}>
                                <Typography level="body-xs" sx={{ fontWeight: 600 }}>
                                  #{item.id}. {item.title} <Typography level="body-xs" color="neutral">({item.ageGroup} yr)</Typography>
                                </Typography>

                                <Chip
                                  size="xs"
                                  variant={st === true ? 'solid' : st === false ? 'solid' : 'outlined'}
                                  color={st === true ? 'success' : st === false ? 'danger' : 'neutral'}
                                >
                                  {st === true ? '✓ Pass' : st === false ? '✗ Fail' : '—'}
                                </Chip>
                              </Box>
                            );
                          })}
                        </Box>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Card>
          )}

          {/* SAVE / INSERT ASSESSMENT FOOTER CARD */}
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'xl', bgcolor: 'background.surface', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                Complete VSMS Record Sheet Evaluation
              </Typography>
              <Typography level="body-xs" color="neutral">
                Save assessment score ({scoring.totalScore}/89 raw items, SA: {scoring.socialAgeMo} mo, SQ: {scoring.sq}%) to patient record database.
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button
                variant="outlined"
                color="neutral"
                onClick={handleReset}
                startDecorator={<RotateLeft />}
              >
                Reset Form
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
        /* ==================== SUBMISSIONS HISTORY / VIEW INSERTED DATA VIEW ==================== */
        <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Typography level="title-lg" startDecorator={<History color="primary" />} sx={{ fontWeight: 800 }}>
              Saved Vineland Social Maturity Scale (VSMS) Records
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
                <th>Raw Score</th>
                <th>Social Age (SA)</th>
                <th>Social Quotient (SQ %)</th>
                <th>Category</th>
                <th>Examiner</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '30px' }}>
                    <Typography level="body-sm" color="neutral">No saved VSMS assessment records found.</Typography>
                  </td>
                </tr>
              ) : (
                filteredHistory.map(rec => (
                  <tr key={rec.id}>
                    <td>{rec.date}</td>
                    <td style={{ fontWeight: 700 }}>{rec.name}</td>
                    <td><Chip size="sm" variant="soft">{rec.mrdNo}</Chip></td>
                    <td style={{ fontWeight: 700 }}>{rec.totalScore || 0} / 89</td>
                    <td style={{ color: '#3B82F6', fontWeight: 700 }}>
                      {rec.socialAgeMo ? `${Math.floor(rec.socialAgeMo / 12)}y ${(rec.socialAgeMo % 12).toFixed(1)}m` : '-'}
                    </td>
                    <td style={{ fontWeight: 800 }}>
                      <Chip size="sm" variant="soft" color={rec.sq >= 90 ? 'success' : rec.sq >= 70 ? 'warning' : 'danger'}>
                        {rec.sq ? `${rec.sq}%` : '-'}
                      </Chip>
                    </td>
                    <td>
                      <Chip size="sm" variant="outlined" color="primary">
                        {rec.category || 'VSMS Assessment'}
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
                        View / Load Form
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
