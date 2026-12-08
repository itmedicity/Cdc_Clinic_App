import React, { useState, useRef } from 'react';
import {
  Box, Sheet, Typography, Button, Card, Badge, Grid, Select, Option,
  FormLabel, FormControl, Avatar
} from '@mui/joy';
import { PlayCircle, TaskAlt, Description, PauseCircle } from '@mui/icons-material';
import { errorNofity } from '../../../Constant/Constant';

const AvatarWithInitial = ({ name }) => {
  const initial = name ? name.charAt(0).toUpperCase() : 'P';
  return (
    <Avatar
      variant="soft"
      color="primary"
      sx={{ fontWeight: 700, width: 44, height: 44, borderRadius: '50%' }}
    >
      {initial}
    </Avatar>
  );
};

export default function TherapistWorklistCard({
  pt,
  allActiveAssignments = [],
  therapistsList = [],
  roomsList = [],
  liveStatusList = [],
  onUpdateAllocation,
  onStartSingleTherapy,
  onPauseSingleTherapy,
  handleOpenCompleteModal,
  getStatusColor
}) {
  const therapies = pt.therapies || [];

  // Local state for therapist & room selections per therapy assignment
  const [selectedTherapists, setSelectedTherapists] = useState({});
  const [selectedRooms, setSelectedRooms] = useState({});

  // Local state and ref to disable Start button on first click and prevent multiple submissions
  const [startingTherapies, setStartingTherapies] = useState({});
  const startingRef = useRef({});

  const handleTherapistSelect = (itemKey, val) => {
    setSelectedTherapists(prev => ({ ...prev, [itemKey]: val }));
  };

  const handleRoomSelect = (itemKey, val) => {
    setSelectedRooms(prev => ({ ...prev, [itemKey]: val }));
  };

  return (
    <Card
      variant="outlined"
      sx={{
        p: 2.5,
        borderRadius: 'lg',
        boxShadow: 'sm',
        borderLeft: '6px solid',
        borderLeftColor:
          pt.therapyStatus === 'Ongoing' || pt.therapyStatus === 'In Session' ? '#0284C7' :
            pt.therapyStatus === 'Completed' ? '#10B981' :
              pt.therapyStatus === 'Paused' ? '#F59E0B' :
                pt.therapyStatus === 'Waiting' ? '#F59E0B' : '#EF4444'
      }}
    >
      <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
        {/* Patient Info Header (Shown ONCE per patient, no name repetition) */}
        <Grid xs={12} sm={4} md={3}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <AvatarWithInitial name={pt.name} />
            <Box>
              <Typography level="title-md" sx={{ fontWeight: 700 }}>{pt.name}</Typography>
              <Typography level="body-xs" color="neutral">MRD #{pt.pt_no}</Typography>
              <Typography level="body-xs" color="neutral">Token #{pt.tokenNo}</Typography>
              <Typography level="body-xs" color="neutral">Dr: {pt.doctorName}</Typography>
            </Box>
          </Box>
          {pt.doctorNotes && (
            <Box sx={{ mt: 1.5, p: 1, bgcolor: 'background.level1', borderRadius: 'sm' }}>
              <Typography level="body-xs" color="neutral" sx={{ fontWeight: 600 }}>Doctor Remarks:</Typography>
              <Typography level="body-xs" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                "{pt.doctorNotes}"
              </Typography>
            </Box>
          )}
        </Grid>

        {/* Therapy Allocations (Each therapy has its own Start/Pause/Complete controls) */}
        <Grid xs={12} sm={8} md={6}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography level="body-xs" color="neutral" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Therapy Allocations ({therapies.length})
              </Typography>
              {therapies.length > 2 && (
                <Typography level="body-xs" color="primary" sx={{ fontSize: '0.7rem', fontWeight: 600 }}>
                  Scroll for more
                </Typography>
              )}
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                ...(therapies.length >= 2 && {
                  maxHeight: '300px',
                  overflowY: 'auto',
                  pr: 0.5,
                  '&::-webkit-scrollbar': {
                    width: '3px'
                  },
                  '&::-webkit-scrollbar-track': {
                    background: 'rgba(0,0,0,0.03)',
                    borderRadius: '4px'
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: 'rgba(0,0,0,0.2)',
                    borderRadius: '4px'
                  }
                })
              }}
            >
              {therapies.map((item) => {
                const itemKey = item.detail_slno || item.assignment_id || `${pt.pt_no}_${item.therapy_type_id}`;
                const defaultTherapistVal = item.is_paused ? (item.paused_em_id || item.em_id || '') : (item.em_id || '');
                const defaultRoomVal = item.is_paused ? (item.paused_room_id || item.room_id || '') : (item.room_id || '');
                const currentTherapistVal = selectedTherapists[itemKey] !== undefined ? selectedTherapists[itemKey] : defaultTherapistVal;
                const currentRoomVal = selectedRooms[itemKey] !== undefined ? selectedRooms[itemKey] : defaultRoomVal;

                const isStarting = !!startingTherapies[itemKey];
                const isSessionLocked = !item.is_paused && (item.therapy_status === 'In Session' || item.therapy_status === 'Ongoing' || item.therapy_status === 'Completed');

                const handleStartClickLocal = async () => {
                  // Prevent multiple submissions if already clicked / starting
                  if (startingRef.current[itemKey] || startingTherapies[itemKey]) {
                    return;
                  }

                  if (!currentTherapistVal) {
                    errorNofity(`Please select a therapist for ${item.therapyName} first.`);
                    return;
                  }
                  if (!currentRoomVal) {
                    errorNofity(`Please select a therapy room for ${item.therapyName} first.`);
                    return;
                  }

                  // Validate if therapist is busy in an active session with another patient
                  let busyTherapistPatient = null;
                  (allActiveAssignments || []).forEach(p => {
                    (p.therapies || []).forEach(t => {
                      const tKey = t.detail_slno || t.assignment_id || `${p.pt_no}_${t.therapy_type_id}`;
                      const isSameItem = itemKey && tKey && String(itemKey) === String(tKey);
                      const isSessionActive = (t.therapy_status === 'In Session' || t.therapy_status === 'Ongoing');
                      if (!isSameItem && isSessionActive && Number(t.em_id) === Number(currentTherapistVal)) {
                        busyTherapistPatient = p.name || `Patient (${p.pt_no})`;
                      }
                    });
                  });

                  if (busyTherapistPatient) {
                    errorNofity(`Selected Therapist is currently conducting an active session with ${busyTherapistPatient}. Please select an available therapist.`);
                    return;
                  }

                  // Validate if room is currently allocated to or occupied by another active therapy session
                  let busyRoomPatient = null;
                  (liveStatusList || []).forEach(ls => {
                    if ((ls.room_status === 'In Session' || ls.room_status === 'Ongoing' || ls.room_status === 'Now Calling') && Number(ls.room_id) === Number(currentRoomVal)) {
                      const isSelf = (item.detail_slno && Number(ls.detail_slno) === Number(item.detail_slno)) || (item.assignment_id && Number(ls.assignment_id) === Number(item.assignment_id));
                      if (!isSelf) {
                        busyRoomPatient = ls.ptc_ptname || 'another patient';
                      }
                    }
                  });

                  (allActiveAssignments || []).forEach(p => {
                    (p.therapies || []).forEach(t => {
                      const tKey = t.detail_slno || t.assignment_id || `${p.pt_no}_${t.therapy_type_id}`;
                      const isSameItem = itemKey && tKey && String(itemKey) === String(tKey);
                      const isSessionActive = (t.therapy_status === 'In Session' || t.therapy_status === 'Ongoing');
                      const isAssignedToRoom = Number(t.room_id) === Number(currentRoomVal);

                      if (!isSameItem && isSessionActive && isAssignedToRoom) {
                        busyRoomPatient = p.name || `Patient (${p.pt_no})`;
                      }
                    });
                  });

                  if (busyRoomPatient) {
                    errorNofity(`Selected Therapy Room is currently occupied by ${busyRoomPatient}. A room cannot be allocated for another therapy until the active session is completed.`);
                    return;
                  }

                  // Disable start button immediately upon first click to prevent multiple database entries
                  startingRef.current[itemKey] = true;
                  setStartingTherapies(prev => ({ ...prev, [itemKey]: true }));

                  try {
                    // Start therapy session directly (passes therapist & room allocation in session payload)
                    if (onStartSingleTherapy) {
                      const success = await onStartSingleTherapy({
                        ...item,
                        em_id: currentTherapistVal,
                        room_id: currentRoomVal
                      }, pt);

                      // If call failed or returned false, re-enable button so therapist can retry
                      if (success === false) {
                        startingRef.current[itemKey] = false;
                        setStartingTherapies(prev => ({ ...prev, [itemKey]: false }));
                      }
                      // If success, leave it disabled until query invalidation updates status to 'In Session'
                    }
                  } catch (err) {
                    console.error("Error starting single therapy:", err);
                    startingRef.current[itemKey] = false;
                    setStartingTherapies(prev => ({ ...prev, [itemKey]: false }));
                  }
                };

                return (
                  <Sheet
                    key={itemKey}
                    variant="soft"
                    color="neutral"
                    sx={{ p: 1.5, borderRadius: 'md', border: '1px solid', borderColor: 'divider' }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography level="title-sm" color="primary" sx={{ fontWeight: 700 }}>
                        {item.therapyName}
                      </Typography>
                      <Badge
                        color={item.is_paused ? 'warning' : (getStatusColor ? getStatusColor(item.therapy_status) : 'neutral')}
                        variant="soft"
                        size="sm"
                      >
                        {item.is_paused ? 'Paused' : item.therapy_status}
                      </Badge>
                    </Box>

                    <Grid container spacing={1} sx={{ alignItems: 'flex-end' }}>
                      <Grid xs={12} sm={4.5}>
                        <FormControl size="sm">
                          <FormLabel sx={{ fontSize: '0.72rem', fontWeight: 600 }}>Assigned Therapist</FormLabel>
                          <Select
                            placeholder="Select Therapist..."
                            value={currentTherapistVal || null}
                            onChange={(e, val) => handleTherapistSelect(itemKey, val)}
                            disabled={isSessionLocked || isStarting}
                            sx={{ borderRadius: 'md', fontSize: '0.8rem' }}
                          >
                            {therapistsList.map(tm => {
                              const therapistEmId = tm.em_id || tm.therapist_master_id;

                              // Check if therapist is busy in an active session with another patient
                              let busyPatientName = null;
                              (allActiveAssignments || []).forEach(p => {
                                (p.therapies || []).forEach(t => {
                                  const tKey = t.detail_slno || t.assignment_id || `${p.pt_no}_${t.therapy_type_id}`;
                                  const isSameItem = itemKey && tKey && String(itemKey) === String(tKey);
                                  const isSessionActive = !t.is_paused && (t.therapy_status === 'In Session' || t.therapy_status === 'Ongoing');
                                  const isAssigned = Number(t.em_id) === Number(therapistEmId) || Number(selectedTherapists[tKey]) === Number(therapistEmId);

                                  if (!isSameItem && isSessionActive && isAssigned) {
                                    busyPatientName = p.name || `Patient (${p.pt_no})`;
                                  }
                                });
                              });

                              const isSelfActiveTherapist = !item.is_paused && (item.therapy_status === 'In Session' || item.therapy_status === 'Ongoing') && Number(currentTherapistVal) === Number(therapistEmId);
                              const isTherapistDisabled = !!busyPatientName && !isSelfActiveTherapist;

                              let label = `${tm.therapist_name}${tm.therapist_desig ? ` (${tm.therapist_desig})` : ''}`;
                              if (isSelfActiveTherapist) {
                                label += ` — In Active Session`;
                              } else if (busyPatientName) {
                                label += ` — Busy (${busyPatientName})`;
                              } else {
                                label += ` — Available`;
                              }

                              return (
                                <Option key={tm.therapist_master_id || tm.em_id} value={therapistEmId} disabled={isTherapistDisabled}>
                                  {label}
                                </Option>
                              );
                            })}
                          </Select>
                        </FormControl>
                      </Grid>

                      <Grid xs={12} sm={4.5}>
                        <FormControl size="sm">
                          <FormLabel sx={{ fontSize: '0.72rem', fontWeight: 600 }}>Therapy Room</FormLabel>
                          <Select
                            placeholder="Select Room..."
                            value={currentRoomVal || null}
                            onChange={(e, val) => handleRoomSelect(itemKey, val)}
                            disabled={isSessionLocked || isStarting}
                            sx={{ borderRadius: 'md', fontSize: '0.8rem' }}
                          >
                            {roomsList.map(rm => {
                              const roomId = rm.room_id;

                              // Check live status list from server
                              const liveItem = (liveStatusList || []).find(ls =>
                                Number(ls.room_id) === Number(rm.room_id) ||
                                Number(ls.room_number) === Number(rm.room_number)
                              );

                              let occupiedPatientName = null;

                              if (liveItem && (liveItem.room_status === 'In Session' || liveItem.room_status === 'Now Calling' || liveItem.room_status === 'Ongoing')) {
                                const isLiveSelf = (item.detail_slno && Number(liveItem.detail_slno) === Number(item.detail_slno)) ||
                                                   (item.assignment_id && Number(liveItem.assignment_id) === Number(item.assignment_id));
                                if (!isLiveSelf) {
                                  occupiedPatientName = liveItem.ptc_ptname || 'In Session';
                                }
                              }

                              // Check activeAssignments across all patients (a room is occupied if in an active session)
                              (allActiveAssignments || []).forEach(p => {
                                (p.therapies || []).forEach(t => {
                                  const tKey = t.detail_slno || t.assignment_id || `${p.pt_no}_${t.therapy_type_id}`;
                                  const isSameItem = itemKey && tKey && String(itemKey) === String(tKey);
                                  const isSessionActive = !t.is_paused && (t.therapy_status === 'In Session' || t.therapy_status === 'Ongoing');
                                  const isAssignedToRoom = Number(t.room_id) === Number(roomId) || Number(selectedRooms[tKey]) === Number(roomId);

                                  if (!isSameItem && isSessionActive && isAssignedToRoom) {
                                    occupiedPatientName = p.name || `Patient (${p.pt_no})`;
                                  }
                                });
                              });

                              const isSelfAssignedRoom = Number(currentRoomVal) === Number(roomId);
                              const isSelfInActiveSession = !item.is_paused && isSelfAssignedRoom && (item.therapy_status === 'In Session' || item.therapy_status === 'Ongoing');
                              const isRoomDisabled = !!occupiedPatientName && !isSelfInActiveSession;

                              let label = `${rm.room_name} (Room #${rm.room_number})`;
                              if (isSelfInActiveSession) {
                                label += ` — In Active Session`;
                              } else if (occupiedPatientName) {
                                label += ` — Allocated (${occupiedPatientName})`;
                              } else {
                                label += ` — Vacant`;
                              }

                              return (
                                <Option key={rm.room_id} value={rm.room_id} disabled={isRoomDisabled}>
                                  {label}
                                </Option>
                              );
                            })}
                          </Select>
                        </FormControl>
                      </Grid>

                      {/* Per-Therapy Action Controls */}
                      <Grid xs={12} sm={3} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, flexWrap: 'wrap' }}>
                        {item.is_paused && (
                          <Button
                            size="sm"
                            color="warning"
                            variant="solid"
                            disabled={isStarting}
                            loading={isStarting}
                            startDecorator={!isStarting ? <PlayCircle sx={{ fontSize: 16 }} /> : null}
                            onClick={handleStartClickLocal}
                            sx={{ borderRadius: 'md', fontWeight: 700, fontSize: '0.75rem', px: 1, py: 0.5 }}
                          >
                            {isStarting ? 'Restarting...' : 'Restart'}
                          </Button>
                        )}

                        {!item.is_paused && (item.therapy_status === 'Pending' || item.therapy_status === 'Waiting') && (
                          <Button
                            size="sm"
                            color="primary"
                            variant="solid"
                            disabled={isStarting}
                            loading={isStarting}
                            startDecorator={!isStarting ? <PlayCircle sx={{ fontSize: 16 }} /> : null}
                            onClick={handleStartClickLocal}
                            sx={{ borderRadius: 'md', fontWeight: 700, fontSize: '0.75rem', px: 1, py: 0.5 }}
                          >
                            {isStarting ? 'Starting...' : 'Start'}
                          </Button>
                        )}

                        {!item.is_paused && (item.therapy_status === 'In Session' || item.therapy_status === 'Ongoing') && (
                          <>
                            <Button
                              size="sm"
                              color="warning"
                              variant="soft"
                              startDecorator={<PauseCircle sx={{ fontSize: 16 }} />}
                              onClick={() => onPauseSingleTherapy && onPauseSingleTherapy({ ...item, room_id: currentRoomVal }, pt)}
                              sx={{ borderRadius: 'md', fontWeight: 600, fontSize: '0.75rem', px: 1, py: 0.5 }}
                            >
                              Pause
                            </Button>
                            <Button
                              size="sm"
                              color="success"
                              variant="solid"
                              startDecorator={<TaskAlt sx={{ fontSize: 16 }} />}
                              onClick={() => handleOpenCompleteModal && handleOpenCompleteModal(pt, { ...item, room_id: currentRoomVal })}
                              sx={{ borderRadius: 'md', color: '#fff', fontWeight: 700, fontSize: '0.75rem', px: 1, py: 0.5 }}
                            >
                              Done
                            </Button>
                          </>
                        )}

                        {item.therapy_status === 'Completed' && (
                          <Button
                            size="sm"
                            color="neutral"
                            variant="soft"
                            startDecorator={<Description sx={{ fontSize: 16 }} />}
                            onClick={() => handleOpenCompleteModal && handleOpenCompleteModal(pt, { ...item, room_id: currentRoomVal })}
                            sx={{ borderRadius: 'md', fontSize: '0.72rem', px: 1, py: 0.5 }}
                          >
                            Summary
                          </Button>
                        )}
                      </Grid>
                    </Grid>
                  </Sheet>
                );
              })}
            </Box>
          </Box>
        </Grid>

        {/* Status Header */}
        <Grid xs={12} sm={12} md={3} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: { xs: 'flex-start', md: 'flex-end' } }}>
          <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Typography level="body-xs" color="neutral">Overall Patient Status</Typography>
            <Badge color={getStatusColor ? getStatusColor(pt.therapyStatus) : 'neutral'} variant="solid" size="md" sx={{ mt: 0.5, borderRadius: 'sm' }}>
              {pt.therapyStatus}
            </Badge>
          </Box>
        </Grid>
      </Grid>
    </Card>
  );
}
