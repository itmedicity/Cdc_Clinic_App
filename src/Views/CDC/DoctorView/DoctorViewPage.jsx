import React, { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useCDC } from '../CDCContext';
import { Box, Tabs, TabList, Tab, TabPanel } from '@mui/joy';
import { useTherapyPatients, useTherapyVisits, useTherapyVisitDetails, useTherapyDoctorMappings } from '../../../commonApi/commonApi';
import { axiosellider, axioslogin } from '../../../Axios/axios';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';

import DoctorHeaderBanner from './components/DoctorHeaderBanner';
import DoctorFilterAndSearch from './components/DoctorFilterAndSearch';
import TodayPatientsList from './components/TodayPatientsList';
import TherapyHistoryList from './components/TherapyHistoryList';
import PatientClinicalSummaryModal from './components/PatientClinicalSummaryModal';

export default function DoctorViewPage() {
  const queryClient = useQueryClient();
  const cdc = useCDC();

  const doctors = cdc?.doctors || [];



  // Fetch live real data from database via custom query hooks
  const { data: dbPatients = [], isLoading: loadingPatients } = useTherapyPatients();
  const { data: dbVisits = [], isLoading: loadingVisits } = useTherapyVisits();
  const { data: dbVisitDetails = [], isLoading: loadingDetails } = useTherapyVisitDetails();
  const { data: doctorMappingsList = [] } = useTherapyDoctorMappings();

  const selectedDoctorId = cdc?.selectedDoctorId ?? 'all';
  const setSelectedDoctorId = cdc?.setSelectedDoctorId || (() => { });
  const selectedHistoryDate = cdc?.selectedHistoryDate || format(new Date(), 'yyyy-MM-dd');
  const setSelectedHistoryDate = cdc?.setSelectedHistoryDate || (() => { });

  const selectedDoctor = doctors.find(d => String(d.id) === String(selectedDoctorId)) || null;

  // Resolve targetDoCode from selectedDoctorId (which may be doc_map_slno or do_code)
  const selectedMapping = doctorMappingsList.find(
    dm => String(dm.doc_map_slno) === String(selectedDoctorId) || String(dm.do_code) === String(selectedDoctorId)
  );
  const targetDoCode = selectedMapping ? selectedMapping.do_code : (selectedDoctorId !== 'all' ? selectedDoctorId : null);


  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Oracle HIS Sync State
  const [isSyncingOracle, setIsSyncingOracle] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(() => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewOnly, setViewOnly] = useState(false);
  const [selectedTherapies, setSelectedTherapies] = useState([]);
  const [doctorNotes, setDoctorNotes] = useState('');
  const [isSavingAssignment, setIsSavingAssignment] = useState(false);

  // Handler to fetch & sync OPD patient registrations & visits from Oracle HIS
  const handleFetchFromOracle = async () => {
    if (isSyncingOracle) return;
    setIsSyncingOracle(true);
    try {
      const payload = { date: format(new Date(), 'dd/MM/yyyy') };
      // const payload = { date: '19/10/2026' };
      // 1. Fetch live OPD registrations from Ellider / Oracle HIS API
      const hisresponse = await axiosellider.post('/admission/getCdcPatients', payload);

      if (hisresponse.data && (hisresponse.data.success === 1 || hisresponse.data.status === 1 || Array.isArray(hisresponse.data.data))) {
        const fetchedList = hisresponse.data.data || hisresponse.data.result || hisresponse.data;
        const saveResponse = await axioslogin.post('/therapypatient/save-oracle-patients', {
          patientList: fetchedList,
          created_by: EmpauthId()
        });

        if (saveResponse.data && saveResponse.data.success === 1) {
          succesNofity(saveResponse.data.message || 'Successfully fetched Oracle OPD patients and saved to database!');
        } else {
          errorNofity(saveResponse.data?.message || 'Database Transaction Failed: Rollback executed.');
        }
      } else {
        errorNofity('No OPD patient records returned from Oracle HIS for today.');
      }
    } catch (err) {
      console.error('Error fetching/syncing Oracle HIS data:', err);
      errorNofity(err.response?.data?.message || err.message || 'An error occurred while syncing Oracle patient data.');
    } finally {
      // Invalidate queries so React Query fetches the newly inserted database rows
      await queryClient.invalidateQueries({ queryKey: ['therapyPatients'] });
      await queryClient.invalidateQueries({ queryKey: ['therapyVisits'] });
      await queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
      await queryClient.invalidateQueries({ queryKey: ['assignedPatientsByDate'] });

      setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setIsSyncingOracle(false);
    }
  };

  // Helper to extract YYYY-MM-DD string consistently in local timezone
  const extractDateStr = (d) => {
    if (!d) return '';
    if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.trim())) {
      return d.trim();
    }
    try {
      const dateObj = new Date(d);
      if (isNaN(dateObj.getTime())) return '';
      return format(dateObj, 'yyyy-MM-dd');
    } catch (e) {
      return String(d);
    }
  };

  // Map OPD visits from therapy_visits table and join therapy_patient demographics
  const mappedPatients = useMemo(() => {
    const list = dbVisits.map((visit) => {
      const pt = dbPatients.find(p => p.pt_no === visit.pt_no) || {};
      const vsdDateStr = extractDateStr(visit.vsd_date);
      const createdDateStr = extractDateStr(visit.created_date);
      // Show vsd_date wise for therapy_visits, falling back to created_date if vsd_date is absent
      const visitDateStr = vsdDateStr || createdDateStr;

      const details = dbVisitDetails.filter(d =>
        (visit.vsc_slno && d.vsc_slno === visit.vsc_slno) ||
        (visit.pt_no && d.pt_no === visit.pt_no && (
          (vsdDateStr && extractDateStr(d.vsd_date) === vsdDateStr) ||
          (createdDateStr && extractDateStr(d.created_date) === createdDateStr)
        ))
      );

      const dobStr = pt.ptd_dob ? extractDateStr(pt.ptd_dob) : '';

      let ageStr = '—';
      if (pt.ptn_yearage !== undefined && pt.ptn_yearage !== null) {
        ageStr = `${pt.ptn_yearage}y ${pt.ptn_monthage || 0}m ${pt.ptn_dayage || 0}d`;
      }

      const remarkText = details.find(d => d.remarks)?.remarks || '';

      // Compute overall therapy completion status
      let computedTherapyStatus = 'None';
      if (details.length > 0) {
        const statuses = details.map(d => (d.therapy_status || 'Pending').trim().toLowerCase());
        if (statuses.every(s => s === 'completed' || s === 'done')) {
          computedTherapyStatus = 'Completed';
        } else if (statuses.some(s => s === 'incomplete' || s === 'not completed' || s === 'cancelled' || s === 'dropped')) {
          computedTherapyStatus = 'Incomplete';
        } else if (statuses.some(s => s === 'ongoing' || s === 'in session' || s === 'in-progress')) {
          computedTherapyStatus = 'Ongoing';
        } else if (statuses.some(s => s === 'waiting')) {
          computedTherapyStatus = 'Waiting';
        } else {
          computedTherapyStatus = 'Pending';
        }
      } else {
        computedTherapyStatus = visit.therapy_status || 'None';
      }

      // Resolve doctor name from doctorMappingsList if visit.doctor_name is generic/missing
      const docMap = doctorMappingsList.find(
        dm => String(dm.do_code).trim().toUpperCase() === String(visit.do_code || '').trim().toUpperCase()
      );
      const resolvedDoctorName = (visit.doctor_name && visit.doctor_name !== 'General OPD')
        ? visit.doctor_name
        : (docMap?.do_name || visit.doctor_name || 'General OPD');

      return {
        id: visit.visit_slno || visit.vsc_slno,
        vsc_slno: visit.vsc_slno,
        patient_id: pt.patient_id,
        pt_no: visit.pt_no,
        name: pt.ptc_ptname || `Patient (${visit.pt_no})`,
        dob: dobStr,
        age: ageStr,
        yearAge: pt.ptn_yearage || 0,
        monthAge: pt.ptn_monthage || 0,
        dayAge: pt.ptn_dayage || 0,
        gender: pt.ptc_sex === 'M' ? 'Male' : pt.ptc_sex === 'F' ? 'Female' : (pt.ptc_sex || '—'),
        mobile: pt.ptc_mobile || '—',
        address: [pt.ptd_loadd1, pt.ptd_loadd2, pt.ptd_loadd3].filter(Boolean).join(', ') || '—',
        tokenNo: visit.vsn_token,
        date: visitDateStr,
        createdDate: createdDateStr,
        created_date: visit.created_date,
        vsd_date: visit.vsd_date,
        vsdDate: vsdDateStr,
        doCode: visit.do_code,
        doctorName: resolvedDoctorName,
        doctorId: visit.do_code || 'all',
        visitStatus: visit.visit_status || 'Checked-In',
        therapyRequired: details.length > 0 || Boolean(visit.therapy_required),
        therapyStatus: computedTherapyStatus,
        assignedTherapies: details.map(d => d.therapy_type_id),
        doctorNotes: remarkText,
        detailsList: details
      };
    });

    // Also include any assigned patients in dbVisitDetails not captured by dbVisits
    const mappedVscSlnos = new Set(list.map(p => p.vsc_slno).filter(Boolean));
    const orphanDetailsMap = new Map();

    dbVisitDetails.forEach(d => {
      if (d.vsc_slno && mappedVscSlnos.has(d.vsc_slno)) return;
      const key = d.vsc_slno || `${d.pt_no}_${extractDateStr(d.vsd_date || d.created_date)}`;
      if (!orphanDetailsMap.has(key)) {
        orphanDetailsMap.set(key, []);
      }
      orphanDetailsMap.get(key).push(d);
    });

    orphanDetailsMap.forEach((details, key) => {
      const first = details[0];
      const pt = dbPatients.find(p => p.pt_no === first.pt_no) || {};
      const vsdDateStr = extractDateStr(first.vsd_date);
      const createdDateStr = extractDateStr(first.created_date);
      const visitDateStr = vsdDateStr || createdDateStr;

      let computedTherapyStatus = 'Pending';
      const statuses = details.map(d => (d.therapy_status || 'Pending').trim().toLowerCase());
      if (statuses.every(s => s === 'completed' || s === 'done')) {
        computedTherapyStatus = 'Completed';
      } else if (statuses.some(s => s === 'incomplete' || s === 'not completed' || s === 'cancelled')) {
        computedTherapyStatus = 'Incomplete';
      } else if (statuses.some(s => s === 'ongoing' || s === 'in session')) {
        computedTherapyStatus = 'Ongoing';
      }

      const docMap = doctorMappingsList.find(
        dm => String(dm.do_code).trim().toUpperCase() === String(first.do_code || '').trim().toUpperCase()
      );
      const resolvedDoctorName = (first.doctor_name && first.doctor_name !== 'General OPD')
        ? first.doctor_name
        : (docMap?.do_name || first.doctor_name || 'General OPD');

      list.push({
        id: first.vsc_slno || `vd_${key}`,
        vsc_slno: first.vsc_slno,
        patient_id: pt.patient_id,
        pt_no: first.pt_no,
        name: first.ptc_ptname || pt.ptc_ptname || `Patient (${first.pt_no})`,
        dob: pt.ptd_dob ? extractDateStr(pt.ptd_dob) : '',
        age: pt.ptn_yearage !== undefined ? `${pt.ptn_yearage}y ${pt.ptn_monthage || 0}m` : '—',
        gender: pt.ptc_sex === 'M' ? 'Male' : pt.ptc_sex === 'F' ? 'Female' : (pt.ptc_sex || '—'),
        mobile: pt.ptc_mobile || '—',
        address: [pt.ptd_loadd1, pt.ptd_loadd2, pt.ptd_loadd3].filter(Boolean).join(', ') || '—',
        tokenNo: first.vsn_token || '—',
        date: visitDateStr,
        createdDate: createdDateStr,
        created_date: first.created_date,
        vsd_date: first.vsd_date,
        vsdDate: vsdDateStr,
        doCode: first.do_code || 'DOC1',
        doctorName: resolvedDoctorName,
        doctorId: first.do_code || 'all',
        visitStatus: 'Completed',
        therapyRequired: true,
        therapyStatus: computedTherapyStatus,
        assignedTherapies: details.map(d => d.therapy_type_id),
        doctorNotes: details.find(d => d.remarks)?.remarks || '',
        detailsList: details
      });
    });

    return list;
  }, [dbPatients, dbVisits, dbVisitDetails, doctorMappingsList]);

  const todayDateStr = format(new Date(), 'yyyy-MM-dd');

  // Today's Patients (filtered strictly by current day's vsd_date from therapy_visits, physician, and search term)
  const todayPatients = mappedPatients.filter(p => {
    const patientVsdDate = p.vsdDate || p.date;
    const isToday = !patientVsdDate || patientVsdDate === todayDateStr;
    const matchesPhysician = selectedDoctorId === 'all' || !targetDoCode ||
      (p.doCode && String(p.doCode).trim().toUpperCase() === String(targetDoCode).trim().toUpperCase()) ||
      String(p.doctorId).trim().toUpperCase() === String(selectedDoctorId).trim().toUpperCase();

    const matchesSearch = searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(p.tokenNo).includes(searchQuery) ||
      (p.pt_no && p.pt_no.toLowerCase().includes(searchQuery.toLowerCase()));
    return isToday && matchesPhysician && matchesSearch;
  });

  // History Patients (filtered strictly by selected history date, physician, search term, and ONLY therapy assigned patients)
  const historyPatients = mappedPatients.filter(p => {
    const itemDate = p.vsdDate || p.date;
    const matchesDate = !selectedHistoryDate || itemDate === selectedHistoryDate || p.createdDate === selectedHistoryDate;
    const matchesPhysician = selectedDoctorId === 'all' || !targetDoCode ||
      (p.doCode && String(p.doCode).trim().toUpperCase() === String(targetDoCode).trim().toUpperCase()) ||
      String(p.doctorId).trim().toUpperCase() === String(selectedDoctorId).trim().toUpperCase();

    const matchesSearch = searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(p.tokenNo).includes(searchQuery) ||
      (p.pt_no && p.pt_no.toLowerCase().includes(searchQuery.toLowerCase()));

    const isTherapyAssigned = Boolean(p.therapyRequired) || (Array.isArray(p.assignedTherapies) && p.assignedTherapies.length > 0) || (Array.isArray(p.detailsList) && p.detailsList.length > 0);

    return matchesDate && matchesPhysician && matchesSearch && isTherapyAssigned;
  });

  const isLoading = loadingPatients || loadingVisits || loadingDetails;

  const openAssignmentModal = (patient, isView = false) => {
    setSelectedPatient(patient);
    setViewOnly(isView);
    setSelectedTherapies(patient.assignedTherapies || []);
    setDoctorNotes(patient.doctorNotes || '');
    setModalOpen(true);
  };

  const handleSaveAssignment = async () => {
    if (isSavingAssignment) return;
    if (!selectedPatient) return;
    if (selectedTherapies.length === 0) {
      errorNofity("Please select at least one therapy program.");
      return;
    }

    try {
      setIsSavingAssignment(true);
      const payload = {
        vsc_slno: selectedPatient.vsc_slno,
        pt_no: selectedPatient.pt_no,
        vsn_token: selectedPatient.tokenNo,
        vsd_date: selectedPatient.vsd_date || selectedPatient.date || format(new Date(), 'yyyy-MM-dd'),
        do_code: selectedPatient.doCode || 'DOC1',
        visit_status: 'Completed',
        therapy_type_ids: selectedTherapies,
        em_id: null,
        room_id: null,
        remarks: doctorNotes,
        created_by: EmpauthId(),
        edited_by: EmpauthId()
      };

      const response = await axioslogin.post('/therapypatient/assign', payload);
      if (response.data && response.data.success === 1) {
        succesNofity('Therapy assignment updated successfully!');
        queryClient.invalidateQueries({ queryKey: ['therapyVisits'] });
        queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
        queryClient.invalidateQueries({ queryKey: ['therapyAssignments'] });
        queryClient.invalidateQueries({ queryKey: ['assignedPatientsByDate'] });
        setModalOpen(false);
      } else {
        errorNofity(response.data?.message || 'Failed to save therapy assignment.');
      }
    } catch (err) {
      console.error("Error saving therapy assignment:", err);
      errorNofity("An error occurred while saving.");
    } finally {
      setIsSavingAssignment(false);
    }
  };

  const handleSetTherapyNotRequired = async (patientId) => {
    const targetPatient = mappedPatients.find(p => p.id === patientId);
    if (!targetPatient) return;

    try {
      const payload = {
        vsc_slno: targetPatient.vsc_slno,
        pt_no: targetPatient.pt_no,
        vsn_token: targetPatient.tokenNo,
        edited_by: EmpauthId()
      };

      const response = await axioslogin.patch('/therapypatient/notrequired', payload);
      if (response.data && response.data.success === 1) {
        succesNofity('Updated status: Therapy Not Required');
        queryClient.invalidateQueries({ queryKey: ['therapyVisits'] });
        queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
      } else {
        errorNofity(response.data?.message || 'Failed to update status.');
      }
    } catch (err) {
      console.error("Error updating therapy status:", err);
      errorNofity("An error occurred while updating status.");
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>
      {/* 1. Doctor View & Consultation Dashboard Banner */}
      <DoctorHeaderBanner
        onFetchOracle={handleFetchFromOracle}
        isSyncing={isSyncingOracle}
        lastSyncTime={lastSyncTime}
      />

      {/* 3. Filter and Search Section */}
      <DoctorFilterAndSearch
        doctors={doctors}
        selectedDoctorId={selectedDoctorId}
        setSelectedDoctorId={setSelectedDoctorId}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedDoctor={selectedDoctor}
      />

      {/* 4. OPD Queue & History Tabs */}
      <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)} sx={{ bgcolor: 'transparent' }}>
        <TabList sx={{ gap: 1, p: 0.5, bgcolor: 'background.level1', borderRadius: 'lg' }}>
          <Tab disableIndicator variant={activeTab === 0 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'md', fontWeight: 700 }}>
            Today's Patients ({todayPatients.length})
          </Tab>
          <Tab disableIndicator variant={activeTab === 1 ? 'solid' : 'plain'} color="primary" sx={{ borderRadius: 'md', fontWeight: 700 }}>
            Therapy History & Archives ({historyPatients.length})
          </Tab>
        </TabList>

        {/* Tab 0: Today's OPD Patients */}
        <TabPanel value={0} sx={{ px: 0, py: 2 }}>
          <TodayPatientsList
            todayPatients={todayPatients}
            openAssignmentModal={openAssignmentModal}
            setTherapyNotRequired={handleSetTherapyNotRequired}
          />
        </TabPanel>

        {/* Tab 1: Therapy History */}
        <TabPanel value={1} sx={{ px: 0, py: 2 }}>
          <TherapyHistoryList
            historyPatients={historyPatients}
            selectedHistoryDate={selectedHistoryDate}
            setSelectedHistoryDate={setSelectedHistoryDate}
            openAssignmentModal={openAssignmentModal}
          />
        </TabPanel>
      </Tabs>

      {/* 5. Patient Clinical Summary & Therapy Assignment Modal */}
      <PatientClinicalSummaryModal
        modalOpen={modalOpen}
        setModalOpen={setModalOpen}
        selectedPatient={selectedPatient}
        viewOnly={viewOnly}
        setViewOnly={setViewOnly}
        selectedTherapies={selectedTherapies}
        setSelectedTherapies={setSelectedTherapies}
        doctorNotes={doctorNotes}
        setDoctorNotes={setDoctorNotes}
        handleSaveAssignment={handleSaveAssignment}
        isSavingAssignment={isSavingAssignment}
      />
    </Box>
  );
}

