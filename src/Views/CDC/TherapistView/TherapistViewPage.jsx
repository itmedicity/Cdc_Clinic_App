import React, { useState, useMemo, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Box, CircularProgress } from '@mui/joy';
import {
  useTherapyVisitDetails,
  useTherapists,
  useTherapyRooms,
  useTherapyTypes,
  useTherapyRoomLiveStatus
} from '../../../commonApi/commonApi';
import { axioslogin } from '../../../Axios/axios';
import { succesNofity, errorNofity, infoNofity, EmpauthId } from '../../Constant/Constant';
import { format } from 'date-fns';

import TherapistHeaderBanner from './components/TherapistHeaderBanner';
import TherapistWorklistGrid from './components/TherapistWorklistGrid';
import CompleteTherapySessionModal from './components/CompleteTherapySessionModal';

export default function TherapistViewPage() {
  const queryClient = useQueryClient();

  // Fetch prescribed therapy details from database (from therapy_visit_details table)
  const { data: dbVisitDetails = [], isLoading: loadingDetails } = useTherapyVisitDetails();
  const { data: dbTherapists = [], isLoading: loadingTherapists } = useTherapists();
  const { data: dbRooms = [], isLoading: loadingRooms } = useTherapyRooms();
  const { data: dbTherapyTypes = [], isLoading: loadingTypes } = useTherapyTypes();
  const { data: dbLiveStatus = [] } = useTherapyRoomLiveStatus();

  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [activePatient, setActivePatient] = useState(null);
  const [activeTherapy, setActiveTherapy] = useState(null);

  // Form State for completion summary
  const [formObservation, setFormObservation] = useState('');
  const [formResponse, setFormResponse] = useState('Cooperative & Engaged');
  const [formNextVisit, setFormNextVisit] = useState('');
  const [formRemarks, setFormRemarks] = useState('');
  const [isSavingSummary, setIsSavingSummary] = useState(false);

  // Group therapy details from therapy_visit_details table by patient (pt_no / vsc_slno) for CURRENT DAY
  const groupedPatientAssignments = useMemo(() => {
    const map = new Map();
    const todayDateStr = format(new Date(), 'yyyy-MM-dd');

    dbVisitDetails.forEach((item) => {
      let itemDateStr = '';
      const rawDate = item.vsd_date || item.created_date;
      if (rawDate) {
        if (typeof rawDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())) {
          itemDateStr = rawDate.trim();
        } else {
          try {
            const d = new Date(rawDate);
            if (!isNaN(d.getTime())) {
              itemDateStr = format(d, 'yyyy-MM-dd');
            }
          } catch (e) {
            itemDateStr = String(rawDate).split('T')[0];
          }
        }
      }

      // Filter to show strictly current day's therapy required patient records
      if (itemDateStr && itemDateStr !== todayDateStr) {
        return;
      }

      const key = item.pt_no || item.vsc_slno;
      if (!key) return;

      if (!map.has(key)) {
        map.set(key, {
          pt_no: item.pt_no,
          vsc_slno: item.vsc_slno,
          name: item.ptc_ptname || `Patient (${item.pt_no})`,
          tokenNo: item.vsn_token || '—',
          doctorName: item.doctor_name || 'Doctor',
          doctorNotes: item.remarks || item.doctor_notes || '',
          date: itemDateStr || todayDateStr,
          therapies: []
        });
      }

      const ptRecord = map.get(key);

      // Resolve therapy name
      const typeObj = dbTherapyTypes.find(t => t.therapy_type_id === item.therapy_type_id);
      const therapyName = item.therapy_name || typeObj?.therapy_name || `Therapy #${item.therapy_type_id}`;

      // Resolve therapist name
      const therapistObj = dbTherapists.find(tm => tm.em_id === item.em_id || tm.therapist_master_id === item.em_id);
      const therapistName = item.therapist_name || therapistObj?.therapist_name || '';

      // Resolve room name
      const roomObj = dbRooms.find(r => r.room_id === item.room_id);
      const roomName = item.room_name || roomObj?.room_name || '';

      const isPaused = item.session_status === 'Paused' && (item.therapy_status === 'Pending' || item.therapy_status === 'Waiting');

      ptRecord.therapies.push({
        detail_slno: item.detail_slno,
        assignment_id: item.assignment_id || item.detail_slno,
        therapy_type_id: item.therapy_type_id,
        therapyName,
        em_id: item.em_id || '',
        therapistName,
        room_id: item.room_id || '',
        roomName,
        therapy_status: item.therapy_status || 'Pending',
        session_status: item.session_status || '',
        is_paused: isPaused,
        paused_em_id: item.paused_em_id || '',
        paused_room_id: item.paused_room_id || '',
        paused_therapist_name: item.paused_therapist_name || '',
        paused_room_name: item.paused_room_name || '',
        doctor_notes: item.remarks || item.doctor_notes,
        therapist_observation: item.therapist_observation || '',
        patient_response: item.patient_response || 'Cooperative & Engaged',
        next_visit_date: item.next_visit_date || '',
        summary_remarks: item.summary_remarks || ''
      });
    });

    // Calculate overall patient status
    return Array.from(map.values()).map(p => {
      const statuses = p.therapies.map(t => t.therapy_status);
      const isAnyPaused = p.therapies.some(t => t.is_paused);
      let overall = 'Pending';
      if (statuses.length > 0 && statuses.every(s => s === 'Completed')) {
        overall = 'Completed';
      } else if (statuses.some(s => s === 'Ongoing' || s === 'In Session')) {
        overall = 'Ongoing';
      } else if (isAnyPaused) {
        overall = 'Paused';
      } else if (statuses.some(s => s === 'Waiting')) {
        overall = 'Waiting';
      } else if (statuses.some(s => s === 'Partial')) {
        overall = 'Partial';
      }
      return {
        ...p,
        therapyStatus: overall,
        assignedTherapies: p.therapies.map(t => t.therapyName)
      };
    });
  }, [dbVisitDetails, dbTherapists, dbRooms, dbTherapyTypes]);

  // Update allocation helper (if needed)
  const handleUpdateAllocation = async (assignment_id, patchData) => {
    try {
      const payload = {
        assignment_id,
        ...patchData,
        edited_by: EmpauthId()
      };
      const response = await axioslogin.patch('/therapypatient/assignment', payload);
      if (response.data && response.data.success === 1) {
        queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
        queryClient.invalidateQueries({ queryKey: ['therapyAssignments'] });
        succesNofity('Allocation saved successfully!');
      } else {
        errorNofity(response.data?.message || 'Failed to update allocation.');
      }
    } catch (err) {
      console.error("Error updating assignment allocation:", err);
      errorNofity("Error saving allocation to database.");
    }
  };

  // Ref to prevent duplicate concurrent starting requests for the same therapy item
  const startingItemsRef = useRef(new Set());

  // Start or Restart a specific single therapy session for a patient
  const handleStartSingleTherapy = async (item, patient) => {
    const itemKey = String(item.detail_slno || item.assignment_id || `${patient.pt_no}_${item.therapy_type_id}`);
    if (startingItemsRef.current.has(itemKey)) {
      console.warn("Session start already in progress for:", itemKey);
      return false;
    }
    startingItemsRef.current.add(itemKey);

    try {
      const isRestart = !!item.is_paused;
      const endpoint = isRestart ? '/therapypatient/restartsession' : '/therapypatient/startsession';

      const payload = {
        detail_slno: item.detail_slno,
        assignment_id: item.assignment_id,
        therapy_type_id: item.therapy_type_id,
        em_id: item.em_id,
        room_id: item.room_id,
        previous_room_id: item.paused_room_id || null,
        pt_no: patient.pt_no || item.pt_no,
        vsc_slno: patient.vsc_slno || item.vsc_slno || `V${String(patient.tokenNo).padStart(9, '0')}`,
        do_code: item.do_code || patient.do_code || 'B001',
        vsn_token: patient.tokenNo || item.vsn_token || 0,
        ptc_ptname: patient.name || item.ptc_ptname || '',
        doctor_notes: patient.doctorNotes || item.doctor_notes || '',
        created_by: EmpauthId(),
        edited_by: EmpauthId()
      };

      const response = await axioslogin.post(endpoint, payload);
      if (response.data && response.data.success === 1) {
        queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
        queryClient.invalidateQueries({ queryKey: ['therapyAssignments'] });
        queryClient.invalidateQueries({ queryKey: ['therapyRoomLiveStatus'] });
        queryClient.invalidateQueries({ queryKey: ['therapyVisits'] });
        succesNofity(`${isRestart ? 'Restarted' : 'Started'} ${item.therapyName} session for ${patient.name}`);
        // Keep in set briefly while queries refetch
        setTimeout(() => {
          startingItemsRef.current.delete(itemKey);
        }, 1500);
        return true;
      } else {
        startingItemsRef.current.delete(itemKey);
        errorNofity(response.data?.message || `Failed to ${isRestart ? 'restart' : 'start'} session.`);
        return false;
      }
    } catch (err) {
      startingItemsRef.current.delete(itemKey);
      console.error("Error starting/restarting single therapy session:", err);
      errorNofity("Error starting therapy session.");
      return false;
    }
  };

  // Pause a specific single therapy session for a patient
  const handlePauseSingleTherapy = async (item, patient) => {
    try {
      const response = await axioslogin.post('/therapypatient/pausesession', {
        detail_slno: item.detail_slno,
        assignment_id: item.assignment_id,
        room_id: item.room_id,
        pt_no: patient.pt_no || item.pt_no,
        therapy_type_id: item.therapy_type_id,
        edited_by: EmpauthId()
      });
      if (response.data && response.data.success === 1) {
        queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
        queryClient.invalidateQueries({ queryKey: ['therapyAssignments'] });
        queryClient.invalidateQueries({ queryKey: ['therapyRoomLiveStatus'] });
        queryClient.invalidateQueries({ queryKey: ['therapyVisits'] });
        infoNofity(`Paused ${item.therapyName} session for ${patient.name}`);
      } else {
        errorNofity(response.data?.message || 'Failed to pause session.');
      }
    } catch (err) {
      console.error("Error pausing single therapy session:", err);
      errorNofity("Error pausing therapy session.");
    }
  };

  const handleOpenCompleteModal = (patient, therapyItem = null) => {
    setActivePatient(patient);
    setActiveTherapy(therapyItem);
    setFormObservation(therapyItem?.therapist_observation || '');
    setFormResponse(therapyItem?.patient_response || 'Cooperative & Engaged');
    setFormNextVisit(
      therapyItem?.next_visit_date
        ? format(new Date(therapyItem.next_visit_date), 'yyyy-MM-dd')
        : ''
    );
    setFormRemarks(therapyItem?.summary_remarks || '');
    setSummaryModalOpen(true);
  };

  const handleSaveSummary = async () => {
    if (isSavingSummary) return;
    if (!activePatient) return;
    try {
      setIsSavingSummary(true);
      if (activeTherapy) {
        await axioslogin.post('/therapypatient/completesession', {
          detail_slno: activeTherapy.detail_slno,
          assignment_id: activeTherapy.assignment_id,
          room_id: activeTherapy.room_id,
          therapist_observation: formObservation,
          patient_response: formResponse,
          next_visit_date: formNextVisit || null,
          remarks: formRemarks,
          edited_by: EmpauthId()
        });
        succesNofity(`Completed ${activeTherapy.therapyName} for ${activePatient.name}`);
      } else {
        const updatePromises = activePatient.therapies.map(t =>
          axioslogin.post('/therapypatient/completesession', {
            detail_slno: t.detail_slno,
            assignment_id: t.assignment_id,
            room_id: t.room_id,
            therapist_observation: formObservation,
            patient_response: formResponse,
            next_visit_date: formNextVisit || null,
            remarks: formRemarks,
            edited_by: EmpauthId()
          })
        );
        await Promise.all(updatePromises);
        succesNofity(`Therapy session completed for ${activePatient.name}`);
      }
      queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
      queryClient.invalidateQueries({ queryKey: ['therapyAssignments'] });
      queryClient.invalidateQueries({ queryKey: ['therapyRoomLiveStatus'] });
      queryClient.invalidateQueries({ queryKey: ['therapyVisits'] });
      setSummaryModalOpen(false);
    } catch (err) {
      console.error("Error completing therapy session:", err);
      errorNofity("Error completing session.");
    } finally {
      setIsSavingSummary(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'success';
      case 'Ongoing':
      case 'In Session': return 'primary';
      case 'Paused': return 'warning';
      case 'Waiting': return 'warning';
      case 'Pending': return 'danger';
      case 'Partial': return 'neutral';
      default: return 'neutral';
    }
  };

  const isLoading = loadingDetails || loadingTherapists || loadingRooms || loadingTypes;

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress size="lg" />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* 1. Header Banner */}
      <TherapistHeaderBanner activeCount={groupedPatientAssignments.length} />

      {/* 2. Worklist Grid */}
      <TherapistWorklistGrid
        activeAssignments={groupedPatientAssignments}
        therapistsList={dbTherapists}
        roomsList={dbRooms}
        liveStatusList={dbLiveStatus}
        onUpdateAllocation={handleUpdateAllocation}
        onStartSingleTherapy={handleStartSingleTherapy}
        onPauseSingleTherapy={handlePauseSingleTherapy}
        handleOpenCompleteModal={handleOpenCompleteModal}
        getStatusColor={getStatusColor}
      />

      {/* 3. Session Completion Modal */}
      <CompleteTherapySessionModal
        open={summaryModalOpen}
        onClose={() => setSummaryModalOpen(false)}
        activePatient={activePatient}
        activeTherapy={activeTherapy}
        formObservation={formObservation}
        setFormObservation={setFormObservation}
        formResponse={formResponse}
        setFormResponse={setFormResponse}
        formNextVisit={formNextVisit}
        setFormNextVisit={setFormNextVisit}
        formRemarks={formRemarks}
        setFormRemarks={setFormRemarks}
        handleSaveSummary={handleSaveSummary}
        isSavingSummary={isSavingSummary}
      />
    </Box>
  );
}
