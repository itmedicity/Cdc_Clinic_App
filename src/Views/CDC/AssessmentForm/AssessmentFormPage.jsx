import React, { useState, useMemo, useEffect } from 'react';
import { Box, Sheet, Typography, Button, Divider, Card, Badge } from '@mui/joy';
import { Print, Save, Replay } from '@mui/icons-material';

import { useCDC } from '../CDCContext';
import { succesNofity, warningNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import { saveClinicalAssessmentApi } from '../../../commonApi/commonApi';
import { validateDobAndEdd, getAppropriateAssessmentAge } from '../utils/patientUtils';

import AssessmentFormHeader from './components/AssessmentFormHeader';
import FormWizardStepper from './components/FormWizardStepper';
import DemographicsSection from './components/DemographicsSection';
import BirthMedicalHistorySection from './components/BirthMedicalHistorySection';
import MilestonesAnthropometrySection from './components/MilestonesAnthropometrySection';
import CdcMatricesSection from './components/CdcMatricesSection';
import ActionPlanSection from './components/ActionPlanSection';
import CompletenessTracker from './components/CompletenessTracker';
import FormSubmissionsHistory from './components/FormSubmissionsHistory';
import FormPreviewModal from './components/FormPreviewModal';

const INITIAL_FORM_STATE = {
  patientSlNo: '',
  pat_details_slno: '',
  patientName: '',
  dob: '',
  edd: '',
  ageYears: '',
  ageMonths: '',
  mrdNo: '',
  date: new Date().toISOString().split('T')[0],
  gender: '',
  referredBy: '',
  informant: '',
  complaints: '',
  selectedComplaints: [],
  birthWeight: '',
  birthOrder: '1',
  antenatal: '',
  natal: '',
  postnatal: '',
  birthHistoryNotes: '',
  pastHistory: '',
  milestones: {
    grossMotor: 'Normal',
    fineMotor: 'Normal',
    language: 'Normal',
    personalSocial: 'Normal'
  },
  developmentHistory: '',
  developmentHistoryNotes: '',
  familyHistory: '',
  examinationFindings: [],
  examinationFindingsNotes: '',
  weightKg: '',
  heightCm: '',
  hcCm: '',
  assessments: {
    tdsc: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    lest: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    ddst: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    vsms: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    tabc: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    mchat: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    others: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    bowelBladder: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    sleep: { active: false, grading: '', headControl: '', sitting: '', standing: '' },
    adl: { active: false, grading: '', headControl: '', sitting: '', standing: '' }
  },
  otherAssessmentsNotes: '',
  comments: '',
  impressions: '',
  treatmentPlan: '',
  followUp: '',
  followUpDate: '',
  em_id: null,
  examinerName: '',
  examinerSignature: ''
};

export default function AssessmentFormPage() {
  const {
    submittedAssessments = [],
    saveAssessmentForm,
    formSection,
    setFormSection,
    activeSessionPatientId,
    setActiveSessionPatientId,
    patients = [],
    completeTherapy,
    setCurrentView
  } = useCDC();


  const [activeSubTab, setActiveSubTab] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedHistoryForm, setSelectedHistoryForm] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectPatientFromSearch = (patientId, passedTarget = null) => {
    setSelectedPatientId(patientId);
    const target = passedTarget || (patients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId));
    if (target) {
      const ptIdNo = target.patient_id || target.pt_no || target.p_slno || target.slNo || target.id;
      const ptName = target.ptc_ptname || target.name || `Patient (${ptIdNo})`;
      const mrd = target.pt_no || target.mrdNo || `MRD-${ptIdNo}`;
      const dobStr = target.ptd_dob ? new Date(target.ptd_dob).toISOString().split('T')[0] : (target.dob || '');
      const eddStr = target.edd ? new Date(target.edd).toISOString().split('T')[0] : (target.ptd_edd || '');
      const sex = target.ptc_sex || target.gender || '';
      const appropriate = getAppropriateAssessmentAge({
        dob: dobStr,
        edd: eddStr,
        ageYears: target.ptn_yearage ?? target.ageYears,
        ageMonths: target.ptn_monthage ?? target.ageMonths
      });
      const yearage = appropriate.years !== undefined ? String(appropriate.years) : (target.ptn_yearage !== undefined && target.ptn_yearage !== null ? String(target.ptn_yearage) : String(target.ageYears || ''));
      const monthage = appropriate.months !== undefined ? String(appropriate.months) : (target.ptn_monthage !== undefined && target.ptn_monthage !== null ? String(target.ptn_monthage) : String(target.ageMonths || ''));

      setForm(prev => ({
        ...prev,
        pt_no: mrd,
        patientSlNo: ptIdNo,
        pat_details_slno: ptIdNo,
        patientName: ptName,
        mrdNo: mrd,
        dob: dobStr,
        edd: eddStr,
        gender: sex,
        ageYears: yearage,
        ageMonths: monthage,
        referredBy: target.referredBy || target.doctorName || '',
        informant: target.informant || 'Mother'
      }));
      succesNofity(`Loaded details for ${ptName}`);
    }
  };

  useEffect(() => {
    if (activeSessionPatientId) {
      const activePatient = patients.find(p => p.id === activeSessionPatientId);
      if (activePatient) {
        setSelectedPatientId(activePatient.id);
        const dobStr = activePatient.dob || '';
        const eddStr = activePatient.edd || activePatient.ptd_edd || '';
        const appropriate = getAppropriateAssessmentAge({
          dob: dobStr,
          edd: eddStr,
          ageYears: activePatient.ageYears,
          ageMonths: activePatient.ageMonths
        });
        const yearage = appropriate.years !== undefined ? String(appropriate.years) : String(activePatient.ageYears || '');
        const monthage = appropriate.months !== undefined ? String(appropriate.months) : String(activePatient.ageMonths || '');

        setForm({
          ...INITIAL_FORM_STATE,
          patientSlNo: activePatient.p_slno || activePatient.slNo || activePatient.id,
          pat_details_slno: activePatient.p_slno || activePatient.slNo || activePatient.id,
          patientName: activePatient.name || '',
          dob: dobStr,
          edd: eddStr,
          ageYears: yearage,
          ageMonths: monthage,
          mrdNo: activePatient.mrdNo || '',
          gender: activePatient.gender || '',
          referredBy: activePatient.referredBy || activePatient.doctorName || '',
          informant: activePatient.informant || 'Mother',
          complaints: activePatient.doctorNotes || '',
          selectedComplaints: activePatient.assignedTherapies || [],
          treatmentPlan: Array.isArray(activePatient.assignedTherapies) ? activePatient.assignedTherapies.join(', ') : (activePatient.assignedTherapies || '')
        });
      }
    } else {
      setSelectedPatientId('');
      setForm(INITIAL_FORM_STATE);
    }
  }, [activeSessionPatientId, patients]);

  const stageCompletions = useMemo(() => {
    const hasValue = (val) => val !== null && val !== undefined && String(val).trim() !== '';

    const stage0 = Boolean(
      hasValue(form.patientName) &&
      hasValue(form.mrdNo) &&
      hasValue(form.dob) &&
      hasValue(form.gender) &&
      hasValue(form.referredBy) &&
      hasValue(form.complaints)
    );
    const stage1 = Boolean(hasValue(form.birthWeight));
    const stage2 = Boolean(
      hasValue(form.weightKg) &&
      hasValue(form.heightCm) &&
      hasValue(form.hcCm)
    );
    const activeAsms = Object.values(form.assessments || {}).filter(a => a && a.active);
    const stage3 = activeAsms.length > 0 && activeAsms.every(a => hasValue(a.grading));
    const stage4 = Boolean(
      hasValue(form.comments) &&
      hasValue(form.impressions) &&
      hasValue(form.treatmentPlan) &&
      hasValue(form.followUp) &&
      hasValue(form.followUpDate) &&
      (hasValue(form.examinerName) || hasValue(form.em_id))
    );
    return [stage0, stage1, stage2, stage3, stage4];
  }, [form]);

  const completeness = useMemo(() => {
    const completedStages = stageCompletions.filter(Boolean).length;
    return Math.round((completedStages / 5) * 100);
  }, [stageCompletions]);

  const handleInputChange = (field, val) => {
    setForm(prev => {
      const updated = { ...prev, [field]: val };
      if (field === 'dob' || field === 'edd') {
        const nextDob = field === 'dob' ? val : prev.dob;
        const nextEdd = field === 'edd' ? val : prev.edd;
        if (nextDob || nextEdd) {
          const appropriate = getAppropriateAssessmentAge({
            dob: nextDob,
            edd: nextEdd,
            ageYears: prev.ageYears,
            ageMonths: prev.ageMonths
          });
          if (appropriate.years !== undefined) updated.ageYears = String(appropriate.years);
          if (appropriate.months !== undefined) updated.ageMonths = String(appropriate.months);
        }
      }
      return updated;
    });
  };

  const handleMilestoneChange = (key, val) => {
    setForm(prev => ({
      ...prev,
      milestones: { ...prev.milestones, [key]: val }
    }));
  };

  const handleAssessmentChange = (key, field, val) => {
    setForm(prev => ({
      ...prev,
      assessments: {
        ...prev.assessments,
        [key]: { ...prev.assessments[key], [field]: val }
      }
    }));
  };

  const handleComplaintChipClick = (complaint) => {
    setForm(prev => {
      const selected = prev.selectedComplaints.includes(complaint)
        ? prev.selectedComplaints.filter(c => c !== complaint)
        : [...prev.selectedComplaints, complaint];

      let text = prev.complaints;
      if (!prev.selectedComplaints.includes(complaint)) {
        text = text ? `${text}, ${complaint}` : complaint;
      } else {
        text = text.replace(new RegExp(`,?\\s*${complaint}`, 'gi'), '').trim();
        if (text.startsWith(',')) text = text.substring(1).trim();
      }

      return {
        ...prev,
        selectedComplaints: selected,
        complaints: text
      };
    });
  };

  const handleImpressionChipClick = (imp) => {
    setForm(prev => {
      const current = prev.impressions || '';
      const updated = current ? `${current}, ${imp}` : imp;
      return { ...prev, impressions: updated };
    });
  };

  const mapDbRecordToForm = (item) => {
    if (!item) return INITIAL_FORM_STATE;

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

    let milestones = {
      grossMotor: item.gross_motor_age || 'Normal',
      fineMotor: item.fine_motor_age || 'Normal',
      language: item.language_expressive_age || 'Normal',
      personalSocial: item.personal_social_age || 'Normal'
    };
    if (item.developmental_milestones_json) {
      const parsedM = parseJsonObject(item.developmental_milestones_json, null);
      if (parsedM) {
        milestones = { ...milestones, ...parsedM };
      }
    }

    let assessments = {};
    let followUpText = '';
    if (item.assessments_json) {
      assessments = parseJsonObject(item.assessments_json, {});
      if (assessments && typeof assessments === 'object' && assessments.follow_up_text) {
        followUpText = assessments.follow_up_text;
      }
    }

    const ptName = item.ptc_ptname || item.patientName || item.name || (item.pt_no ? `Patient (${item.pt_no})` : '');
    const mrd = item.pt_no || item.mrdNo || '';
    const dobStr = item.ptd_dob ? new Date(item.ptd_dob).toISOString().split('T')[0] : (item.dob || '');
    const eddStr = item.edd ? new Date(item.edd).toISOString().split('T')[0] : (item.ptd_edd || '');
    const sex = item.ptc_sex || item.gender || '';
    const yrAge = item.ptn_yearage !== undefined && item.ptn_yearage !== null ? String(item.ptn_yearage) : String(item.ageYears || '');
    const moAge = item.ptn_monthage !== undefined && item.ptn_monthage !== null ? String(item.ptn_monthage) : String(item.ageMonths || '');

    return {
      assessment_id: item.assessment_id,
      pt_no: mrd,
      patient_id: item.patient_id || item.patientSlNo || item.pt_no,
      patientSlNo: item.patient_id || item.patientSlNo || item.pt_no,
      pat_details_slno: item.patient_id || item.patientSlNo || item.pt_no,
      patientName: ptName,
      mrdNo: mrd,
      dob: dobStr,
      edd: eddStr,
      ageYears: yrAge,
      ageMonths: moAge,
      gender: sex,
      date: item.assessment_date ? new Date(item.assessment_date).toISOString().split('T')[0] : (item.date || new Date().toISOString().split('T')[0]),
      referredBy: item.referred_by || item.referredBy || '',
      informant: item.informant || '',
      complaints: item.chief_complaints || item.complaints || '',
      selectedComplaints: item.chief_complaints ? item.chief_complaints.split(', ') : [],
      birthWeight: item.birth_weight || item.birthWeight || '',
      birthOrder: item.birth_order || item.birthOrder || '1',
      antenatal: item.antenatal_history || item.antenatal || '',
      natal: item.natal_history || item.natal || '',
      postnatal: item.postnatal_history || item.postnatal || '',
      pastHistory: item.past_history || item.pastHistory || '',
      familyHistory: item.family_history || item.familyHistory || '',
      milestones,
      examinationFindings: item.examination_findings || item.examinationFindings || '',
      examinationFindingsNotes: item.examination_findings || item.examinationFindingsNotes || '',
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
      em_id: item.em_id || null,
      examinerName: item.examiner_name || item.examinerName || '',
      examinerSignature: item.examiner_signature || item.examinerSignature || ''
    };
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;

    const hasVal = (v) => v !== null && v !== undefined && String(v).trim() !== '';
    if (!hasVal(form.patientName)) {
      warningNofity('Patient Name is mandatory in Demographic Information.');
      return;
    }
    if (!hasVal(form.mrdNo)) {
      warningNofity('MRD Number is mandatory in Demographic Information.');
      return;
    }
    const dobEddValidation = validateDobAndEdd({
      dob: form.dob,
      edd: form.edd,
      ageYears: form.ageYears,
      ageMonths: form.ageMonths,
      assessmentDate: form.date
    });
    if (!dobEddValidation.isValid) {
      warningNofity(dobEddValidation.error);
      return;
    }
    if (!hasVal(form.gender)) {
      warningNofity('Gender selection is mandatory in Demographic Information.');
      return;
    }
    if (!hasVal(form.referredBy)) {
      warningNofity('Referred By field is mandatory in Demographic Information.');
      return;
    }
    if (!hasVal(form.complaints)) {
      warningNofity('Chief Complaints is mandatory.');
      return;
    }

    // Action Plan mandatory fields validation
    if (!hasVal(form.comments)) {
      warningNofity('Clinical Summary & Diagnostic Comments is mandatory in Action Plan.');
      if (formSection !== 4 && setFormSection) setFormSection(4);
      return;
    }
    if (!hasVal(form.impressions)) {
      warningNofity('Clinical Diagnostic Impressions is mandatory in Action Plan.');
      if (formSection !== 4 && setFormSection) setFormSection(4);
      return;
    }
    if (!hasVal(form.treatmentPlan)) {
      warningNofity('Treatment Plan is mandatory in Action Plan.');
      if (formSection !== 4 && setFormSection) setFormSection(4);
      return;
    }
    if (!hasVal(form.followUp)) {
      warningNofity('Follow Up is mandatory in Action Plan.');
      if (formSection !== 4 && setFormSection) setFormSection(4);
      return;
    }
    if (!hasVal(form.followUpDate)) {
      warningNofity('Follow-up Date / Period is mandatory in Examiner Attestation.');
      if (formSection !== 4 && setFormSection) setFormSection(4);
      return;
    }
    if (!hasVal(form.examinerName) && !hasVal(form.em_id)) {
      warningNofity('Examiner Attestation (Physician Name) is mandatory in Action Plan.');
      if (formSection !== 4 && setFormSection) setFormSection(4);
      return;
    }

    const apiPayload = {
      assessment_id: form.assessment_id || form.id || undefined,
      assignment_id: form.assignment_id || 0,
      pt_no: form.pt_no || form.patient_id || form.patientSlNo || form.selectedPatientId || form.pat_details_slno || form.mrdNo || 0,
      referred_by: form.referredBy || '',
      informant: form.informant || '',
      chief_complaints: form.complaints || '',
      assessment_date: form.date || new Date().toISOString().split('T')[0],
      edd: form.edd || null,
      examiner_name: form.examinerName || '',
      examiner_signature: form.examinerSignature || form.examinerName || '',
      created_by: EmpauthId(),
      edited_by: EmpauthId(),

      // Medical History
      birth_weight: form.birthWeight ? parseFloat(form.birthWeight) : null,
      birth_order: form.birthOrder ? parseInt(form.birthOrder) : 1,
      antenatal_history: form.antenatal || '',
      natal_history: form.natal || '',
      postnatal_history: form.postnatal || '',
      past_history: form.pastHistory || '',
      family_history: form.familyHistory || '',

      // Physical & Development
      gross_motor_age: form.milestones?.grossMotor || '',
      fine_motor_age: form.milestones?.fineMotor || '',
      language_expressive_age: form.milestones?.language || '',
      personal_social_age: form.milestones?.personalSocial || '',
      developmental_milestones_json: JSON.stringify(form.milestones || {}),
      weight_kg: form.weightKg ? parseFloat(form.weightKg) : null,
      height_cm: form.heightCm ? parseFloat(form.heightCm) : null,
      hc_cm: form.hcCm ? parseFloat(form.hcCm) : null,

      // Plan & Impressions
      assessments_json: JSON.stringify({
        ...(form.assessments || {}),
        follow_up_text: form.followUp || ''
      }),
      other_assessments_notes: form.otherAssessmentsNotes || '',
      examination_findings: form.examinationFindingsNotes || (Array.isArray(form.examinationFindings) ? form.examinationFindings.join(', ') : form.examinationFindings || ''),
      clinical_comments: form.comments || '',
      impressions: form.impressions || '',
      treatment_plan: form.treatmentPlan || '',
      follow_up_date: form.followUpDate || (form.followUp && !isNaN(new Date(form.followUp).getTime()) ? form.followUp : null)
    };

    try {
      setIsSubmitting(true);
      let saveRes = null;
      try {
        saveRes = await saveClinicalAssessmentApi(apiPayload);
        succesNofity(form.assessment_id ? 'Clinical Assessment Record updated successfully!' : 'Clinical Assessment Form successfully inserted!');
      } catch (err) {
        console.error('Error saving clinical assessment to database:', err);
        errorNofity('Failed to save Clinical Assessment: ' + (err.response?.data?.message || err.message));
        return;
      }

      const submittedRecord = {
        ...form,
        assessment_id: saveRes?.data?.assessment_id || saveRes?.assessment_id || form.assessment_id || Date.now(),
        date: form.date || new Date().toISOString().split('T')[0]
      };

      // Do NOT open preview modal on submit (user can use "Preview Form" button if they want to preview)
      setIsPreviewOpen(false);
      setSelectedHistoryForm(null);

      const payload = {
        ...form,
        pat_details_slno: form.pat_details_slno || form.patientSlNo || 1,
        assessment_date: form.date,
        referred_by: form.referredBy,
        informant: form.informant
      };

      saveAssessmentForm && saveAssessmentForm(payload, { silent: true });

      if (activeSessionPatientId) {
        const gradingMetric = Object.keys(form.assessments)
          .filter(key => form.assessments[key].active && form.assessments[key].grading)
          .map(key => `${key.toUpperCase()}: ${form.assessments[key].grading}`)
          .join(', ') || 'Assessment Completed';

        completeTherapy && completeTherapy(activeSessionPatientId, {
          observation: form.comments || form.examinationFindingsNotes || 'Therapy evaluation completed.',
          response: gradingMetric,
          nextVisitDate: form.followUpDate || '',
          remarks: form.otherAssessmentsNotes || 'Home guidelines recommended.'
        }, { silent: true });

        setActiveSessionPatientId && setActiveSessionPatientId(null);
        setForm(INITIAL_FORM_STATE);
        setSelectedPatientId('');
        setFormSection && setFormSection(0);
        setCurrentView && setCurrentView('therapist');
      } else {
        setForm(INITIAL_FORM_STATE);
        setSelectedPatientId('');
        setFormSection && setFormSection(0);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pb: 4 }}>
      {/* 1. Sticky Header Banner with Integrated Sub-Tab Buttons */}
      <AssessmentFormHeader activeSubTab={activeSubTab} setActiveSubTab={setActiveSubTab} />

      <Divider />

      {activeSubTab === 0 ? (
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'stretch', flexDirection: { xs: 'column', lg: 'row' }, minHeight: 0 }}>
          {/* Main Form Area */}
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>

            {/* Stepper Progress Bar */}
            <FormWizardStepper
              formSection={formSection}
              setFormSection={setFormSection}
              stageCompletions={stageCompletions}
            />

            <Card
              variant="outlined"
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                p: { xs: 2, sm: 3, md: 3.5 },
                borderRadius: 'xl',
                boxShadow: 'md',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.surface'
              }}
            >
              {/* Section Title Header */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                <Typography level="title-lg" sx={{ fontWeight: 800, color: 'primary.plainColor', fontSize: '1.2rem' }}>
                  {formSection === 0 && 'Demographic Information & Complaints'}
                  {formSection === 1 && 'Birth & Medical History'}
                  {formSection === 2 && 'Developmental Milestones & Anthropometry'}
                  {formSection === 3 && 'Developmental Assessments (CDC Grading)'}
                  {formSection === 4 && 'Action Plan & Signature Sign-off'}
                </Typography>
                <Badge size="md" color="primary" variant="solid" sx={{ borderRadius: 'sm', px: 1.5, py: 0.5 }}>
                  Section {formSection + 1} of 5
                </Badge>
              </Box>

              <Divider sx={{ mb: 3, flexShrink: 0 }} />

              {/* Scrollable Section Content */}
              <Box
                sx={{
                  flex: 1,
                  overflowY: 'auto',
                  mb: 2.5,
                  pr: 1,
                  scrollbarWidth: 'thin',
                  '&::-webkit-scrollbar': { width: '6px' },
                  '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0,0,0,0.1)', borderRadius: '4px' }
                }}
              >
                {formSection === 0 && (
                  <DemographicsSection
                    form={form}
                    handleInputChange={handleInputChange}
                    patients={patients}
                    selectedPatientId={selectedPatientId}
                    setSelectedPatientId={setSelectedPatientId}
                    handleSelectPatientFromSearch={handleSelectPatientFromSearch}
                    handleComplaintChipClick={handleComplaintChipClick}
                    setForm={setForm}
                  />
                )}

                {formSection === 1 && (
                  <BirthMedicalHistorySection
                    form={form}
                    handleInputChange={handleInputChange}
                  />
                )}

                {formSection === 2 && (
                  <MilestonesAnthropometrySection
                    form={form}
                    handleInputChange={handleInputChange}
                    handleMilestoneChange={handleMilestoneChange}
                  />
                )}

                {formSection === 3 && (
                  <CdcMatricesSection
                    form={form}
                    handleAssessmentChange={handleAssessmentChange}
                    handleInputChange={handleInputChange}
                  />
                )}

                {formSection === 4 && (
                  <ActionPlanSection
                    form={form}
                    handleInputChange={handleInputChange}
                    handleImpressionChipClick={handleImpressionChipClick}
                  />
                )}
              </Box>

              {/* Wizard Footer Navigation */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <Button
                    variant="outlined"
                    color="neutral"
                    disabled={formSection === 0}
                    onClick={() => setFormSection && setFormSection(prev => Math.max(0, prev - 1))}
                    sx={{ borderRadius: 'md' }}
                  >
                    Previous Section
                  </Button>
                  {activeSessionPatientId && (
                    <Button
                      variant="soft"
                      color="danger"
                      onClick={() => {
                        if (window.confirm("Pause this session and return to Therapist Worklist? Your data can be resumed later.")) {
                          setActiveSessionPatientId && setActiveSessionPatientId(null);
                          setForm(INITIAL_FORM_STATE);
                          setFormSection && setFormSection(0);
                          setCurrentView && setCurrentView('therapist');
                        }
                      }}
                      sx={{ borderRadius: 'md' }}
                    >
                      Pause Session
                    </Button>
                  )}
                </Box>

                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  {formSection < 4 ? (
                    <Button
                      variant="solid"
                      color="primary"
                      onClick={() => setFormSection && setFormSection(prev => Math.min(4, prev + 1))}
                      sx={{ borderRadius: 'md' }}
                    >
                      Next Section
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="soft"
                        color="neutral"
                        startDecorator={<Print />}
                        onClick={() => setIsPreviewOpen(true)}
                        sx={{ borderRadius: 'md' }}
                      >
                        Preview Form
                      </Button>
                      <Button
                        variant="solid"
                        color="success"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                        startDecorator={<Save />}
                        onClick={handleSubmit}
                        sx={{ borderRadius: 'md' }}
                      >
                        Submit & Save
                      </Button>
                    </>
                  )}
                </Box>
              </Box>

            </Card>
          </Box>

          {/* Right Side Completeness Tracker */}
          <CompletenessTracker
            completeness={completeness}
            INITIAL_FORM_STATE={INITIAL_FORM_STATE}
            setForm={setForm}
            setFormSection={setFormSection}
          />
        </Box>
      ) : (
        <FormSubmissionsHistory
          submittedAssessments={submittedAssessments}
          selectedHistoryForm={selectedHistoryForm}
          setSelectedHistoryForm={setSelectedHistoryForm}
          setIsPreviewOpen={setIsPreviewOpen}
          setForm={setForm}
          setSelectedPatientId={setSelectedPatientId}
          setActiveSubTab={setActiveSubTab}
        />
      )}

      {/* Printable Preview Modal Overlay */}
      <FormPreviewModal
        isPreviewOpen={isPreviewOpen}
        setIsPreviewOpen={setIsPreviewOpen}
        form={form}
        selectedHistoryForm={selectedHistoryForm}
        setSelectedHistoryForm={setSelectedHistoryForm}
      />
    </Box>
  );
}
