import React, { useState, useMemo } from 'react';
import { Box, Divider, Tabs, TabList, Tab } from '@mui/joy';
import { Edit, History } from '@mui/icons-material';

import { useCDC } from '../CDCContext';
import { succesNofity, warningNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import { saveDevAssessmentApi } from '../../../commonApi/commonApi';
import { validateDobAndEdd, getAppropriateAssessmentAge } from '../utils/patientUtils';

import DevAssessmentHeader from './components/DevAssessmentHeader';
import DevAssessmentStepper from './components/DevAssessmentStepper';
import ChildDemographicsStep from './components/ChildDemographicsStep';
import ComplaintsAndHistoryStep from './components/ComplaintsAndHistoryStep';
import ScalesMatrixStep from './components/ScalesMatrixStep';
import GrowthMetricsStep from './components/GrowthMetricsStep';
import ClinicalSummaryStep from './components/ClinicalSummaryStep';
import FormProgressSummaryPanel from './components/FormProgressSummaryPanel';
import DevFormSubmissionsHistory from './components/DevFormSubmissionsHistory';
import DevFormPrintModal from './components/DevFormPrintModal';

const INITIAL_FORM_STATE = {
  patientSlNo: '',
  pat_details_slno: '',
  name: '',
  dob: '',
  ageYears: '',
  ageMonths: '',
  gender: '',
  mrdNo: '',
  date: new Date().toISOString().split('T')[0],
  referredBy: '',
  informant: '',
  edd: '',
  time: '',
  timePeriod: 'AM',
  presentingComplaints: '',
  selectedComplaints: [],
  inattention: false,
  speechRegression: false,
  screenTime: false,
  familyHistory: '',
  birthHistory: '',
  medicalHistory: '',
  developmentalHistory: '',
  tdscResult: '',
  tdscNotes: '',
  lestResult: '',
  lestNotes: '',
  ddstResult: '',
  ddstNotes: '',
  vsmsResult: '',
  vsmsNotes: '',
  tabcResult: '',
  tabcNotes: '',
  mchatResult: '',
  mchatNotes: '',
  othersResult: '',
  othersNotes: '',
  weight: '',
  heightLength: '',
  headCircumference: '',
  cdcGrading: '',
  atAngles: '',
  comments: '',
  em_id: null,
  examinerName: '',
  signature: ''
};

export default function DevAssessmentFormPage() {
  const { submittedDevAssessments = [], saveDevAssessmentForm, patients = [] } = useCDC();

  const [activeSubTab, setActiveSubTab] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedHistoryForm, setSelectedHistoryForm] = useState(null);
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stageCompletions = useMemo(() => {
    const step0 = Boolean(form.name && form.mrdNo && form.dob && form.gender);
    const step1 = Boolean(form.presentingComplaints && String(form.presentingComplaints).trim());
    const step2 = Boolean(form.tdscResult || form.lestResult || form.ddstResult || form.vsmsResult || form.tabcResult || form.mchatResult);
    const step3 = Boolean(form.weight && form.heightLength);
    const step4 = Boolean(
      form.comments && String(form.comments).trim() &&
      (form.examinerName || form.em_id)
    );
    return [step0, step1, step2, step3, step4];
  }, [form]);

  const completenessPercentage = useMemo(() => {
    const completed = stageCompletions.filter(Boolean).length;
    return Math.round((completed / 5) * 100);
  }, [stageCompletions]);

  const handleSelectPatientFromSearch = (patientId, passedTarget = null) => {
    setSelectedPatientId(patientId);
    const target = passedTarget || (patients || []).find(p => String(p.patient_id || p.id || p.pt_no) === String(patientId));
    if (target) {
      const ptName = target.ptc_ptname || target.name || `Patient (${target.patient_id || target.pt_no || target.id})`;
      const mrd = target.pt_no || target.mrdNo || `MRD-${target.patient_id || target.id}`;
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
        patientSlNo: target.patient_id || target.p_slno || target.slNo || target.id || target.pt_no,
        pat_details_slno: target.patient_id || target.p_slno || target.slNo || target.id || target.pt_no,
        name: ptName,
        mrdNo: mrd,
        dob: dobStr,
        edd: eddStr,
        gender: sex,
        ageYears: yearage,
        ageMonths: monthage,
        referredBy: target.referredBy || target.doctorName || '',
        informant: target.informant || ''
      }));
      succesNofity(`Loaded details for ${ptName}`);
    }
  };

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

  const handleCheckboxToggle = (field) => {
    setForm(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleComplaintChipClick = (item) => {
    setForm(prev => {
      const exists = prev.selectedComplaints.includes(item);
      const updated = exists
        ? prev.selectedComplaints.filter(c => c !== item)
        : [...prev.selectedComplaints, item];

      let text = prev.presentingComplaints;
      if (!exists) {
        text = text ? `${text}, ${item}` : item;
      } else {
        text = text.replace(new RegExp(`,?\\s*${item}`, 'gi'), '').trim();
        if (text.startsWith(',')) text = text.substring(1).trim();
      }

      return {
        ...prev,
        selectedComplaints: updated,
        presentingComplaints: text
      };
    });
  };

  const handleReset = () => {
    setForm(INITIAL_FORM_STATE);
    setSelectedPatientId('');
    setCurrentStep(0);
    succesNofity("Form reset successfully.");
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;
    if (!form.name || !form.mrdNo) {
      warningNofity("Please select a child patient and verify MRD Number before saving.");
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

    if (!form.presentingComplaints || !String(form.presentingComplaints).trim()) {
      warningNofity("Presenting Complaints Details is mandatory in Presenting Complaints & History.");
      if (currentStep !== 1 && setCurrentStep) setCurrentStep(1);
      return;
    }

    if (!form.comments || !String(form.comments).trim()) {
      warningNofity("Action Plan & Summary Comments is mandatory in Clinical Summary & Doctor Sign-off.");
      if (currentStep !== 4 && setCurrentStep) setCurrentStep(4);
      return;
    }

    if (!form.examinerName && !form.em_id) {
      warningNofity("Examiner / Physician Name is mandatory in Clinical Summary & Doctor Sign-off.");
      if (currentStep !== 4 && setCurrentStep) setCurrentStep(4);
      return;
    }

    const payload = {
      ...form,
      pt_no: form.mrdNo,
      pat_details_slno: form.pat_details_slno || form.patientSlNo || 1,
      assessment_date: form.date,
      referred_by: form.referredBy,
      informant: form.informant,
      created_by: EmpauthId(),
      edited_by: EmpauthId()
    };

    try {
      setIsSubmitting(true);
      const res = await saveDevAssessmentApi(payload);
      if (res && (res.success === 1 || res.status === 1 || res.dev_id || res.id)) {
        succesNofity("Developmental Assessment Form saved successfully!");
        saveDevAssessmentForm && saveDevAssessmentForm(payload);
        setForm(INITIAL_FORM_STATE);
        setSelectedPatientId('');
        setCurrentStep(0);
        setActiveSubTab(1);
      } else {
        errorNofity(res?.message || "Failed to save Developmental Assessment Form.");
      }
    } catch (err) {
      console.error("API error saving Dev Assessment Form:", err);
      errorNofity(err.response?.data?.message || err.message || "Failed to save Developmental Assessment Form.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredHistory = useMemo(() => {
    if (!historySearchQuery) return submittedDevAssessments;
    const q = historySearchQuery.toLowerCase();
    return submittedDevAssessments.filter(item =>
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.mrdNo && item.mrdNo.toLowerCase().includes(q)) ||
      (item.date && item.date.includes(q))
    );
  }, [submittedDevAssessments, historySearchQuery]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pb: 4 }}>
      {/* Header Banner */}
      <DevAssessmentHeader activeSubTab={activeSubTab} setActiveSubTab={setActiveSubTab} />

      <Divider />

      {activeSubTab === 0 ? (
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'stretch', flexWrap: { xs: 'wrap-reverse', md: 'nowrap' } }}>
          {/* Main Form Stepper Container */}
          <Box sx={{ flex: 1, minWidth: { xs: '100%', md: 680 }, display: 'flex', flexDirection: 'column' }}>

            <DevAssessmentStepper
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              stageCompletions={stageCompletions}
            />

            {currentStep === 0 && (
              <ChildDemographicsStep
                form={form}
                handleInputChange={handleInputChange}
                patients={patients}
                selectedPatientId={selectedPatientId}
                setSelectedPatientId={setSelectedPatientId}
                handleSelectPatientFromSearch={handleSelectPatientFromSearch}
                setCurrentStep={setCurrentStep}
                setForm={setForm}
              />
            )}

            {currentStep === 1 && (
              <ComplaintsAndHistoryStep
                form={form}
                handleInputChange={handleInputChange}
                handleCheckboxToggle={handleCheckboxToggle}
                handleComplaintChipClick={handleComplaintChipClick}
                setCurrentStep={setCurrentStep}
              />
            )}

            {currentStep === 2 && (
              <ScalesMatrixStep
                form={form}
                handleInputChange={handleInputChange}
                setCurrentStep={setCurrentStep}
              />
            )}

            {currentStep === 3 && (
              <GrowthMetricsStep
                form={form}
                handleInputChange={handleInputChange}
                setCurrentStep={setCurrentStep}
              />
            )}

            {currentStep === 4 && (
              <ClinicalSummaryStep
                form={form}
                handleInputChange={handleInputChange}
                setCurrentStep={setCurrentStep}
                setIsPreviewOpen={setIsPreviewOpen}
                handleSubmit={handleSubmit}
                isSubmitting={isSubmitting}
              />
            )}
          </Box>

          {/* Right Summary & Progress Panel */}
          <FormProgressSummaryPanel
            completenessPercentage={completenessPercentage}
            form={form}
            handleReset={handleReset}
            setIsPreviewOpen={setIsPreviewOpen}
          />
        </Box>
      ) : (
        <DevFormSubmissionsHistory
          historySearchQuery={historySearchQuery}
          setHistorySearchQuery={setHistorySearchQuery}
          filteredHistory={filteredHistory}
          setSelectedHistoryForm={setSelectedHistoryForm}
          setIsPreviewOpen={setIsPreviewOpen}
        />
      )}

      {/* Printable Preview Modal Overlay */}
      <DevFormPrintModal
        isPreviewOpen={isPreviewOpen}
        setIsPreviewOpen={setIsPreviewOpen}
        selectedHistoryForm={selectedHistoryForm}
        form={form}
      />
    </Box>
  );
}
