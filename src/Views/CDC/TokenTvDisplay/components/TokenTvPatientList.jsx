import React from 'react';
import { Card, Box, Typography } from '@mui/joy';

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case 'In Session':
    case 'Therapy Started':
    case 'Ongoing':
      return { color: 'primary', label: 'In Session' };
    case 'Calling Token':
    case 'Now Calling':
    case 'Waiting':
      return { color: 'warning', label: 'Now Calling' };
    case 'Completed':
      return { color: 'info', label: 'Completed' };
    default:
      return { color: 'neutral', label: 'Vacant / Ready' };
  }
};

export default function TokenTvPatientList({ fiveRooms = [] }) {
  // Only display rooms where a patient therapy session is currently active ('In Session', 'Ongoing', 'Now Calling')
  // Deduplicate active rooms so same room/patient/therapy never appears more than once on TV screen
  const activeRooms = React.useMemo(() => {
    const roomMap = new Map();
    fiveRooms.forEach(room => {
      if (room.status === 'In Session' || room.status === 'Ongoing' || room.status === 'Now Calling') {
        const roomId = room.room_id || room.id;
        if (!roomMap.has(roomId)) {
          roomMap.set(roomId, room);
        }
      }
    });
    return Array.from(roomMap.values());
  }, [fiveRooms]);

  return (
    <Card
      variant="outlined"
      sx={{
        p: 0,
        borderRadius: 'xl',
        bgcolor: 'background.surface',
        borderColor: 'divider',
        overflow: 'hidden',
        boxShadow: 'sm'
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '2fr 2fr 1.5fr',
          px: 3,
          py: 2,
          bgcolor: 'background.level1',
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Typography level="title-sm" color="primary" sx={{ fontWeight: 900, letterSpacing: 1.5, textTransform: 'uppercase' }}>
          TOKEN & MRD NUMBER
        </Typography>
        <Typography level="title-sm" color="primary" sx={{ fontWeight: 900, letterSpacing: 1.5, textTransform: 'uppercase' }}>
          ROOM NUMBER
        </Typography>
        <Typography level="title-sm" color="primary" sx={{ fontWeight: 900, letterSpacing: 1.5, textTransform: 'uppercase' }}>
          STATUS
        </Typography>
      </Box>

      {activeRooms.length === 0 ? (
        <Box sx={{ p: 5, textAlign: 'center', bgcolor: 'background.surface' }}>
          <Typography level="title-lg" color="neutral" sx={{ fontWeight: 800 }}>
            No Active Therapy Sessions Currently in Progress
          </Typography>
          <Typography level="body-sm" color="neutral" sx={{ mt: 0.5, fontWeight: 500 }}>
            Occupied room sessions will appear automatically on screen as therapists start each session.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {activeRooms.map((room, idx) => {
            const badgeStyle = getStatusBadgeStyle(room.status);

            return (
              <Box
                key={room.room_id || room.id || idx}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 2fr 1.5fr',
                  alignItems: 'center',
                  px: 3,
                  py: 2.5,
                  bgcolor: idx % 2 === 0 ? 'background.surface' : 'background.level1',
                  borderBottom: idx === activeRooms.length - 1 ? 'none' : '1px solid',
                  borderColor: 'divider',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: 'background.level1'
                  }
                }}
              >
                {/* 1. TOKEN & MRD NUMBER */}
                <Box>
                  <Typography
                    level="title-lg"
                    color="primary"
                    sx={{
                      fontWeight: 900,
                      fontSize: { xs: '1.5rem', md: '2.1rem' },
                      letterSpacing: '0.5px',
                      lineHeight: 1.1
                    }}
                  >
                    TOKEN #{room.tokenNo || room.pt_no}
                  </Typography>
                  <Typography level="body-xs" color="neutral" sx={{ mt: 0.4, fontWeight: 700, fontSize: '0.9rem' }}>
                    {room.mrdNo ? room.mrdNo : `MRD #${room.pt_no || '—'}`}
                  </Typography>
                </Box>

                {/* 2. ROOM NUMBER */}
                <Box>
                  <Typography
                    level="title-lg"
                    color="primary"
                    sx={{
                      fontWeight: 900,
                      fontSize: { xs: '1.5rem', md: '2.1rem' },
                      letterSpacing: '0.5px'
                    }}
                  >
                    {room.roomTitle || `ROOM ${room.id}`}
                  </Typography>
                </Box>

                {/* 3. STATUS */}
                <Box>
                  <Typography
                    color={badgeStyle.color}
                    sx={{
                      fontWeight: 700,
                      fontSize: { xs: '1.1rem', md: '1.35rem' },
                      letterSpacing: '0.5px'
                    }}
                  >
                    {badgeStyle.label}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Card>
  );
}
