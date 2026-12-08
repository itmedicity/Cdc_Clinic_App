import React, { useState, useEffect, useMemo } from 'react';
import { Box, CircularProgress } from '@mui/joy';
import { useTherapyRoomLiveStatus, useTherapyRooms } from '../../../commonApi/commonApi';
import { socket } from '../../../socket/socketClient';

import TokenTvHeader from './components/TokenTvHeader';
import TokenTvPatientList from './components/TokenTvPatientList';
import CallingTokenModal from './components/CallingTokenModal';

export default function TokenTvDisplayPage() {
  const { data: dbLiveStatus = [], isLoading: loadingLive } = useTherapyRoomLiveStatus();
  const { data: dbRooms = [] } = useTherapyRooms();

  const speakAnnouncement = (tokenNo, roomName) => {
    const text = `Attention please! Token number ${tokenNo}, please report to ${roomName}.`;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  // Active Calling Token State for BIG POPUP OVERLAY
  const [callingTokenData, setCallingTokenData] = useState(null);
  const [countdown, setCountdown] = useState(8);

  // Listen for real-time WebSocket token call broadcasts
  useEffect(() => {
    const handleTokenCalled = (data) => {
      console.log('WebSocket token-called event received on Token TV:', data);
      if (data && data.tokenNo) {
        setCallingTokenData(data);
        speakAnnouncement(data.tokenNo, data.roomTitle || data.roomName);
      }
    };

    socket.on('token-called', handleTokenCalled);
    return () => {
      socket.off('token-called', handleTokenCalled);
    };
  }, []);

  // Auto-dismiss timer
  useEffect(() => {
    if (!callingTokenData) return;
    setCountdown(8);
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setCallingTokenData(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [callingTokenData]);

  // Build room data for active rooms using backend data (therapy_rooms & therapy_room_live_status)
  const liveRooms = useMemo(() => {
    const activeDbRooms = dbRooms.filter(r => Number(r.room_status) === 1);

    return activeDbRooms.map(dbRoom => {
      const roomNo = dbRoom.room_number;
      const roomId = dbRoom.room_id;

      // Find matching live status record strictly for this physical room number or room_id
      const liveItem = dbLiveStatus.find(ls =>
        (roomId && Number(ls.room_id) === Number(roomId)) ||
        (ls.room_number && Number(ls.room_number) === Number(roomNo))
      );

      const roomTitle = `ROOM ${roomNo}`;
      const roomDescription = dbRoom.room_name || liveItem?.room_name || liveItem?.therapy_name || `Therapy Room ${roomNo}`;

      // Only show patient & therapist details when a therapy session is currently active ('In Session' or 'Now Calling')
      const isSessionActive = liveItem && (liveItem.room_status === 'In Session' || liveItem.room_status === 'Now Calling');

      const patientName = isSessionActive ? (liveItem.ptc_ptname || '') : '';
      const tokenNo = isSessionActive ? (liveItem.vsn_token || null) : null;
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
        specialty: roomDescription,
        patientName,
        tokenNo,
        mrdNo,
        therapistName,
        status,
        assignment_id: isSessionActive ? liveItem.assignment_id : null
      };
    });
  }, [dbRooms, dbLiveStatus]);

  const triggerTokenCall = (tokenNo, patientName, roomName, roomTitle, roomDescription) => {
    if (!tokenNo) return;
    const fullRoomName = roomName?.startsWith('Therapy Room') ? roomName : `Therapy Room ${roomName}`;
    const data = {
      tokenNo,
      patientName: patientName || 'Patient',
      roomName: fullRoomName,
      roomTitle: roomTitle || fullRoomName,
      roomDescription: roomDescription || 'Therapy Clinic',
      specialty: roomDescription || 'Therapy Clinic'
    };
    setCallingTokenData(data);
    speakAnnouncement(tokenNo, fullRoomName);
  };

  if (loadingLive) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress size="lg" />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
        bgcolor: 'background.body',
        borderRadius: 'xl',
        color: 'text.primary',
        minHeight: '85vh',
        transition: 'background-color 0.2s ease, color 0.2s ease'
      }}
    >
      {/* 1. Header with CurrentTimeClock */}
      <TokenTvHeader />

      {/* 2. Patient List for 5 Rooms (Live from therapy_room_live_status) */}
      <TokenTvPatientList
        fiveRooms={liveRooms}
        callingTokenData={callingTokenData}
        triggerTokenCall={triggerTokenCall}
      />

      {/* 3. On-Screen Calling Token Overlay Modal */}
      <CallingTokenModal
        callingTokenData={callingTokenData}
        setCallingTokenData={setCallingTokenData}
        countdown={countdown}
        speakAnnouncement={speakAnnouncement}
      />
    </Box>
  );
}
