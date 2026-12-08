import React, { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Box, Card, Typography, Button, Chip, Table, Sheet, Grid
} from '@mui/joy';
import { VolumeUp, Tv, MeetingRoom, AccessTime, PauseCircle } from '@mui/icons-material';
import {
  useTherapyRoomLiveStatus,
  useTherapyRooms,
  useTherapyVisitDetails,
  useTherapyAssignments
} from '../../../commonApi/commonApi';
import { axioslogin } from '../../../Axios/axios';
import { socket } from '../../../socket/socketClient';
import { succesNofity, warningNofity, infoNofity, errorNofity, EmpauthId } from '../../Constant/Constant';

export default function CallTokenPage({ setActiveMenu }) {
  const queryClient = useQueryClient();
  const [processingTokenId, setProcessingTokenId] = useState(null);

  const { data: dbLiveStatus = [] } = useTherapyRoomLiveStatus();
  const { data: dbRooms = [] } = useTherapyRooms();
  const { data: dbVisitDetails = [] } = useTherapyVisitDetails();
  const { data: dbAssignments = [] } = useTherapyAssignments();

  // Dynamic active rooms from therapy_room_master table (room_status = 1)
  const activeRooms = useMemo(() => {
    // Filter active status rooms from therapy_room_master
    const activeDbRooms = dbRooms.filter(r => Number(r.room_status) === 1);

    return activeDbRooms.map(dbRoom => {
      const roomNo = dbRoom.room_number;
      const roomId = dbRoom.room_id;

      // Match live status item strictly for this physical room number or room_id
      const liveItem = dbLiveStatus.find(ls =>
        (roomId && Number(ls.room_id) === Number(roomId)) ||
        (ls.room_number && Number(ls.room_number) === Number(roomNo))
      );

      const roomTitle = `ROOM ${roomNo}`;
      const roomDescription = dbRoom.room_name || liveItem?.room_name || liveItem?.therapy_name || `Therapy Room ${roomNo}`;
      const isSessionActive = liveItem && (liveItem.room_status === 'In Session' || liveItem.room_status === 'Now Calling' || liveItem.room_status === 'Ongoing');

      const patientName = isSessionActive ? (liveItem.ptc_ptname || '') : '';
      const tokenNo = isSessionActive ? (liveItem.vsn_token || liveItem.pt_no || null) : null;
      const mrdNo = isSessionActive && liveItem.pt_no ? `MRD #${liveItem.pt_no}` : '';
      const therapistName = isSessionActive ? (liveItem.therapist_name || 'Assigned Therapist') : '—';
      const status = isSessionActive ? liveItem.room_status : 'Vacant';

      return {
        id: roomId || roomNo,
        room_id: roomId || roomNo,
        room_number: roomNo,
        name: dbRoom.room_name || `Therapy Room ${roomNo}`,
        roomTitle,
        roomDescription,
        patientName,
        tokenNo,
        mrdNo,
        therapistName,
        status,
        assignment_id: isSessionActive ? liveItem.assignment_id : null,
        detail_slno: isSessionActive ? (liveItem.detail_slno || liveItem.assignment_id) : null
      };
    });
  }, [dbRooms, dbLiveStatus]);

  // Active Assigned Token Queue (only shows patients who have BOTH therapist AND therapy room assigned)
  const activeAssignedQueue = useMemo(() => {
    const queueMap = new Map();

    // 1. Process dbVisitDetails (prescribed & active therapies)
    dbVisitDetails.forEach(item => {
      const status = item.therapy_status || 'Pending';
      // Exclude completed or not required sessions from active Call Token queue
      if (status === 'Completed' || status === 'Therapy Not Required') {
        return;
      }

      // Filter out patients who do NOT have both therapist (em_id) AND therapy room (room_id) assigned
      const hasTherapist = item.em_id !== null && item.em_id !== undefined && item.em_id !== '' && Number(item.em_id) > 0;
      const hasRoom = item.room_id !== null && item.room_id !== undefined && item.room_id !== '' && Number(item.room_id) > 0;

      if (!hasTherapist || !hasRoom) {
        return;
      }

      const key = `${item.pt_no || item.vsc_slno}_${item.therapy_type_id}`;
      queueMap.set(key, {
        id: item.detail_slno || item.assignment_id,
        detail_slno: item.detail_slno,
        assignment_id: item.assignment_id,
        room_id: item.room_id,
        therapy_type_id: item.therapy_type_id,
        em_id: item.em_id,
        pt_no: item.pt_no,
        patientName: item.ptc_ptname || `Patient (${item.pt_no})`,
        tokenNo: item.vsn_token || item.pt_no,
        vsn_token: item.vsn_token || item.pt_no,
        assignedRoom: item.room_name || `Therapy Room ${item.room_id}`,
        therapyType: item.therapy_name || 'Therapy',
        status: status
      });
    });

    // 2. Process dbAssignments fallback if any missing
    dbAssignments.forEach(item => {
      const status = item.therapy_status || 'Pending';
      if (status === 'Completed' || status === 'Therapy Not Required') {
        return;
      }

      const hasTherapist = item.em_id !== null && item.em_id !== undefined && item.em_id !== '' && Number(item.em_id) > 0;
      const hasRoom = item.room_id !== null && item.room_id !== undefined && item.room_id !== '' && Number(item.room_id) > 0;

      if (!hasTherapist || !hasRoom) {
        return;
      }

      const key = `${item.pt_no || item.vsc_slno}_${item.therapy_type_id}`;
      if (!queueMap.has(key)) {
        queueMap.set(key, {
          id: item.assignment_id,
          detail_slno: item.detail_slno || item.assignment_id,
          assignment_id: item.assignment_id,
          room_id: item.room_id,
          therapy_type_id: item.therapy_type_id,
          em_id: item.em_id,
          pt_no: item.pt_no,
          patientName: item.ptc_ptname || `Patient (${item.pt_no})`,
          tokenNo: item.vsn_token || item.pt_no,
          vsn_token: item.vsn_token || item.pt_no,
          assignedRoom: item.room_name || `Therapy Room ${item.room_id}`,
          therapyType: item.therapy_name || 'Therapy',
          status: status
        });
      }
    });

    return Array.from(queueMap.values()).sort((a, b) => (a.tokenNo || 0) - (b.tokenNo || 0));
  }, [dbVisitDetails, dbAssignments]);

  const getStatusChipColor = (status) => {
    switch (status) {
      case 'In Session':
      case 'Ongoing': return 'primary';
      case 'Paused': return 'warning';
      case 'Waiting': return 'warning';
      case 'Pending': return 'neutral';
      default: return 'neutral';
    }
  };

  // Pause session handler for corresponding patient/room
  const handlePausePatientSession = async (target) => {
    if (!target) return;
    const targetId = target.detail_slno || target.id || target.assignment_id;
    if (processingTokenId === targetId) return;

    try {
      setProcessingTokenId(targetId);
      const payload = {
        detail_slno: target.detail_slno || target.id || target.assignment_id,
        assignment_id: target.assignment_id || target.id,
        room_id: target.room_id || 1,
        pt_no: target.pt_no || '',
        therapy_type_id: target.therapy_type_id || 1,
        edited_by: EmpauthId()
      };

      const response = await axioslogin.post('/therapypatient/pausesession', payload);
      if (response.data && response.data.success === 1) {
        queryClient.invalidateQueries({ queryKey: ['therapyRoomLiveStatus'] });
        queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
        queryClient.invalidateQueries({ queryKey: ['therapyAssignments'] });
        queryClient.invalidateQueries({ queryKey: ['therapyVisits'] });
        infoNofity(`Paused session for Token #${target.tokenNo || target.vsn_token || ''}`);
      } else {
        errorNofity(response.data?.message || 'Failed to pause session.');
      }
    } catch (err) {
      console.error("Error pausing patient session:", err);
      errorNofity("An error occurred while pausing session.");
    } finally {
      setProcessingTokenId(null);
    }
  };

  // Combined handler: Calls token and auto-restarts session if Paused or Pending (with ZERO table insertions)
  const handleCallTokenAction = async (item) => {
    if (!item) return;
    if (processingTokenId === item.id) return;

    try {
      setProcessingTokenId(item.id);
      // 1. If session is Paused or Pending, restart it first (ZERO table insertions)
      if (item.status === 'Paused' || item.status === 'Pending' || item.status === 'Waiting') {
        try {
          const payload = {
            detail_slno: item.detail_slno || item.id || item.assignment_id,
            assignment_id: item.assignment_id || item.id,
            room_id: item.room_id || 1,
            therapy_type_id: item.therapy_type_id || 1,
            vsn_token: item.tokenNo || item.vsn_token || 0,
            ptc_ptname: item.patientName || item.ptc_ptname || '',
            pt_no: item.pt_no || '',
            em_id: item.em_id || 1,
            edited_by: EmpauthId()
          };

          const response = await axioslogin.post('/therapypatient/restartsession', payload);
          if (response.data && response.data.success === 1) {
            queryClient.invalidateQueries({ queryKey: ['therapyRoomLiveStatus'] });
            queryClient.invalidateQueries({ queryKey: ['therapyVisitDetails'] });
            queryClient.invalidateQueries({ queryKey: ['therapyAssignments'] });
            queryClient.invalidateQueries({ queryKey: ['therapyVisits'] });
          }
        } catch (err) {
          console.error("Error auto-restarting session on Call Token:", err);
        }
      }

      // 2. Broadcast token call over WebSocket to Token TV Display
      dispatchTokenCall(
        item.tokenNo,
        item.patientName,
        item.assignedRoom,
        `ROOM ${item.assignedRoom}`,
        item.therapyType
      );
    } finally {
      setProcessingTokenId(null);
    }
  };

  // Function to dispatch token broadcast over WebSocket
  const dispatchTokenCall = (tokenNo, patientName, roomName, roomTitle, roomDescription) => {
    if (!tokenNo) {
      warningNofity('No active token number found to call!');
      return;
    }

    const payload = {
      tokenNo,
      patientName: patientName || 'Patient',
      roomName: roomName || 'Therapy Room',
      roomTitle: roomTitle || roomName || 'ROOM',
      roomDescription: roomDescription || 'Therapy Clinic',
      timestamp: new Date().toISOString()
    };

    // 1. Emit real-time WebSocket event to all connected clients
    socket.emit('call-token', payload);
    succesNofity(`📢 Real-Time WebSocket Call Broadcasted for Token #${tokenNo}!`);

    // 2. Switch UI view to Token TV Display if callback provided
    if (setActiveMenu) {
      setActiveMenu('token_tv');
    }
  };

  // Handler for CALL NEXT TOKEN button
  // const handleCallNextToken = () => {
  //   // Find first active session room or first waiting queue patient
  //   const activeRoomWithToken = fiveRooms.find(r => r.tokenNo && (r.status === 'In Session' || r.status === 'Now Calling'));

  //   if (activeRoomWithToken) {
  //     dispatchTokenCall(
  //       activeRoomWithToken.tokenNo,
  //       activeRoomWithToken.patientName,
  //       activeRoomWithToken.name,
  //       activeRoomWithToken.roomTitle,
  //       activeRoomWithToken.roomDescription
  //     );
  //   } else if (activeAssignedQueue.length > 0) {
  //     const nextInQueue = activeAssignedQueue[0];
  //     handleCallTokenAction(nextInQueue);
  //   } else {
  //     warningNofity('No active therapy sessions or waiting tokens available to call!');
  //   }
  // };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pb: 4 }}>
      {/* Header Banner */}
      <Card
        variant="solid"
        color="primary"
        sx={{
          p: { xs: 1.25, sm: 1.5, md: 2, lg: 2.25, xl: 2.5 },
          borderRadius: 'xl',
          background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
          boxShadow: 'md',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: { xs: 1.5, sm: 2 }
        }}
      >
        <Box sx={{ color: 'common.white' }}>
          <Typography level="h3" sx={{ color: 'white', fontWeight: 900, fontSize: { xs: '1.05rem', sm: '1.15rem', md: '1.25rem', lg: '1.4rem', xl: '1.55rem' } }}>
            📢 Call Token Management Console
          </Typography>
          <Typography level="body-sm" sx={{ color: 'rgba(255,255,255,0.85)', mt: 0.25, fontWeight: 500, fontSize: { xs: '0.72rem', sm: '0.78rem', md: '0.82rem', lg: '0.88rem', xl: '0.92rem' } }}>
            Broadcast real-time token
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {/* <Button
            size="lg"
            variant="solid"
            color="warning"
            startDecorator={<Campaign sx={{ fontSize: 26 }} />}
            onClick={handleCallNextToken}
            sx={{
              fontWeight: 900,
              fontSize: '1.05rem',
              px: 3,
              py: 1.4,
              borderRadius: 'xl',
              boxShadow: 'lg',
              '&:hover': { transform: 'scale(1.03)' }
            }}
          >
            CALL NEXT TOKEN
          </Button> */}

          <Button
            size="lg"
            variant="outlined"
            sx={{
              color: 'white',
              borderColor: 'rgba(255,255,255,0.4)',
              fontWeight: 800,
              borderRadius: 'xl',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' }
            }}
            startDecorator={<Tv />}
            onClick={() => setActiveMenu && setActiveMenu('token_tv')}
          >
            Go To Token TV
          </Button>
        </Box>
      </Card>

      {/* Therapy Rooms Dispatch Cards */}
      <Box>
        <Typography level="title-lg" sx={{ fontWeight: 800, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
          <MeetingRoom color="primary" /> Room Real-Time Status & Dispatch Controls
        </Typography>

        <Grid container spacing={2}>
          {activeRooms.length === 0 ? (
            <Grid xs={12}>
              <Sheet variant="outlined" sx={{ p: 3, textAlign: 'center', borderRadius: 'xl', bgcolor: 'background.level1' }}>
                <Typography level="body-md" color="neutral" sx={{ fontWeight: 600 }}>
                  No active therapy rooms found in Room Master.
                </Typography>
              </Sheet>
            </Grid>
          ) : (
            activeRooms.map((room) => {
              const isOccupied = room.status === 'In Session' || room.status === 'Now Calling' || room.status === 'Ongoing';

              return (
                <Grid xs={12} sm={6} md={4} lg={2.4} key={room.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      borderRadius: 'xl',
                      p: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minHeight: 210,
                      bgcolor: isOccupied ? 'background.surface' : 'background.level1',
                      borderColor: isOccupied ? 'primary.outlinedBorder' : 'divider',
                      boxShadow: isOccupied ? 'sm' : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography level="title-md" sx={{ fontWeight: 900, color: 'primary.main' }}>
                          {room.roomTitle}
                        </Typography>
                        <Chip
                          size="sm"
                          variant="soft"
                          color={isOccupied ? 'success' : 'neutral'}
                          sx={{ fontWeight: 800 }}
                        >
                          {isOccupied ? 'Occupied' : 'Vacant'}
                        </Chip>
                      </Box>

                      <Typography level="body-xs" color="neutral" noWrap sx={{ fontWeight: 600, mb: 1.5 }}>
                        {room.roomDescription}
                      </Typography>

                      {isOccupied ? (
                        <Box sx={{ bgcolor: 'primary.softBg', p: 1.5, borderRadius: 'md', border: '1px solid', borderColor: 'primary.outlinedBorder' }}>
                          <Typography level="title-lg" color="primary" sx={{ fontWeight: 900, fontSize: '1.3rem' }}>
                            TOKEN #{room.tokenNo || '—'}
                          </Typography>
                          <Typography level="body-xs" sx={{ fontWeight: 700, color: 'text.primary', mt: 0.2 }}>
                            {room.patientName || 'Patient'}
                          </Typography>
                          <Typography level="body-xs" color="neutral" sx={{ fontWeight: 600 }}>
                            {room.mrdNo}
                          </Typography>
                        </Box>
                      ) : (
                        <Box sx={{ py: 2, textAlign: 'center', bgcolor: 'background.body', borderRadius: 'md', border: '1px dashed', borderColor: 'divider' }}>
                          <Typography level="body-xs" color="neutral" sx={{ fontWeight: 600 }}>
                            No Active Session
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                      <Button
                        size="sm"
                        variant={isOccupied ? 'solid' : 'soft'}
                        color={isOccupied ? 'primary' : 'neutral'}
                        disabled={!isOccupied}
                        startDecorator={<VolumeUp sx={{ fontSize: 18 }} />}
                        onClick={() => dispatchTokenCall(room.tokenNo, room.patientName, room.name, room.roomTitle, room.roomDescription)}
                        sx={{ flex: 1, fontWeight: 800, borderRadius: 'md' }}
                      >
                        Call Token
                      </Button>

                      {isOccupied && (
                        <Button
                          size="sm"
                          variant="outlined"
                          color="warning"
                          startDecorator={<PauseCircle sx={{ fontSize: 18 }} />}
                          onClick={() => handlePausePatientSession(room)}
                          sx={{ fontWeight: 800, borderRadius: 'md' }}
                        >
                          Pause
                        </Button>
                      )}
                    </Box>
                  </Card>
                </Grid>
              );
            })
          )}
        </Grid>
      </Box>

      {/* Active Assigned Patient Tokens Queue */}
      <Box sx={{ mt: 1 }}>
        <Typography level="title-lg" sx={{ fontWeight: 800, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccessTime color="primary" /> Active Assigned Patient Tokens ({activeAssignedQueue.length})
        </Typography>

        <Sheet variant="outlined" sx={{ borderRadius: 'xl', overflow: 'hidden' }}>
          <Table hoverRow size="md">
            <thead>
              <tr>
                <th>TOKEN #</th>
                <th>PATIENT NAME</th>
                <th>MRD NUMBER</th>
                <th>THERAPY TYPE</th>
                <th>SESSION STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {activeAssignedQueue.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '24px' }}>
                    <Typography level="body-sm" color="neutral">
                      No active patient tokens currently in queue. Completed sessions are logged in History.
                    </Typography>
                  </td>
                </tr>
              ) : (
                activeAssignedQueue.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Typography level="title-sm" color="primary" sx={{ fontWeight: 900 }}>
                        Token #{item.tokenNo}
                      </Typography>
                    </td>
                    <td>
                      <Typography level="body-sm" sx={{ fontWeight: 700 }}>
                        {item.patientName}
                      </Typography>
                    </td>
                    <td>
                      <Typography level="body-sm" color="neutral">
                        MRD #{item.pt_no}
                      </Typography>
                    </td>
                    <td>
                      <Chip size="sm" variant="soft" color="info" sx={{ fontWeight: 700 }}>
                        {item.therapyType}
                      </Chip>
                    </td>
                    <td>
                      <Chip size="sm" variant="solid" color={getStatusChipColor(item.status)} sx={{ fontWeight: 800 }}>
                        {item.status}
                      </Chip>
                    </td>
                    <td>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Button
                          size="sm"
                          variant="soft"
                          color="primary"
                          startDecorator={<VolumeUp />}
                          loading={processingTokenId === item.id}
                          disabled={processingTokenId !== null}
                          onClick={() => handleCallTokenAction(item)}
                          sx={{ fontWeight: 800 }}
                        >
                          Call Token
                        </Button>

                        {(item.status === 'In Session' || item.status === 'Ongoing') && (
                          <Button
                            size="sm"
                            variant="outlined"
                            color="warning"
                            startDecorator={<PauseCircle />}
                            loading={processingTokenId === (item.detail_slno || item.id || item.assignment_id)}
                            disabled={processingTokenId !== null}
                            onClick={() => handlePausePatientSession(item)}
                            sx={{ fontWeight: 800 }}
                          >
                            Pause
                          </Button>
                        )}
                      </Box>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Sheet>
      </Box>
    </Box>
  );
}



