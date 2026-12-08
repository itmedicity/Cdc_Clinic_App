import React from 'react';
import {
  Box, Sheet, Typography, Button, Card, Avatar, FormControl, FormLabel, Input, Chip
} from '@mui/joy';
import { CalendarMonth, Description, ConfirmationNumber, CheckCircle, Cancel, AccessTime, Edit } from '@mui/icons-material';
import { useTherapyTypes } from '../../../../commonApi/commonApi';

const AvatarWithInitial = ({ name }) => {
  const initial = name ? name.charAt(0) : 'P';
  return (
    <Avatar
      variant="soft"
      color="primary"
      sx={{ fontWeight: 700, width: 42, height: 42, borderRadius: '50%' }}
    >
      {initial}
    </Avatar>
  );
};

export default function TherapyHistoryList({
  historyPatients = [],
  selectedHistoryDate = '2026-07-07',
  setSelectedHistoryDate,
  openAssignmentModal
}) {
  const { data: therapyTypes = [] } = useTherapyTypes();

  const getTherapyName = (item) => {
    if (typeof item === 'number' || !isNaN(Number(item))) {
      const found = therapyTypes.find(t => Number(t.therapy_type_id) === Number(item));
      return found ? found.therapy_name : `Therapy #${item}`;
    }
    return String(item);
  };

  const getStatusChip = (statusStr) => {
    const s = String(statusStr || 'Pending').trim().toLowerCase();
    if (s === 'completed' || s === 'done') {
      return <Chip size="sm" variant="soft" color="success" startDecorator={<CheckCircle sx={{ fontSize: 13 }} />}>Completed</Chip>;
    }
    if (s === 'incomplete' || s === 'not completed' || s === 'cancelled' || s === 'dropped') {
      return <Chip size="sm" variant="soft" color="danger" startDecorator={<Cancel sx={{ fontSize: 13 }} />}>Incomplete / Not Completed</Chip>;
    }
    if (s === 'ongoing' || s === 'in session' || s === 'in-progress') {
      return <Chip size="sm" variant="soft" color="primary" startDecorator={<AccessTime sx={{ fontSize: 13 }} />}>Ongoing</Chip>;
    }
    return <Chip size="sm" variant="soft" color="warning" startDecorator={<AccessTime sx={{ fontSize: 13 }} />}>Pending</Chip>;
  };

  const getBorderColor = (statusStr) => {
    const s = String(statusStr || 'Pending').trim().toLowerCase();
    if (s === 'completed' || s === 'done') return '#10B981';
    if (s === 'incomplete' || s === 'not completed' || s === 'cancelled') return '#EF4444';
    if (s === 'ongoing' || s === 'in session') return '#2563EB';
    return '#F59E0B';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3, flexWrap: 'wrap' }}>
        <FormControl size="sm">
          <FormLabel startDecorator={<CalendarMonth />}>Select History Date</FormLabel>
          <Input
            type="date"
            value={selectedHistoryDate}
            onChange={(e) => setSelectedHistoryDate && setSelectedHistoryDate(e.target.value)}
            sx={{ borderRadius: 'md', width: 220 }}
          />
        </FormControl>
        <Typography level="body-sm" color="neutral" sx={{ mt: 3 }}>
          Archived therapy assigned patients for <b>{selectedHistoryDate}</b> ({historyPatients.length} patient{historyPatients.length !== 1 ? 's' : ''})
        </Typography>
      </Box>

      {historyPatients.length === 0 ? (
        <Sheet sx={{ textAlign: 'center', p: 5, borderRadius: 'lg', bgcolor: 'background.surface' }}>
          <Typography level="body-lg" color="neutral">
            No therapy assigned patient history records on {selectedHistoryDate}.
          </Typography>
        </Sheet>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {historyPatients.map(patient => (
            <Card
              key={patient.id}
              variant="outlined"
              sx={{
                p: 2.5,
                borderRadius: 'lg',
                borderLeft: '5px solid',
                borderLeftColor: getBorderColor(patient.therapyStatus),
                boxShadow: 'sm',
                '&:hover': { borderColor: 'primary.outlinedBorder', boxShadow: 'md' }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <AvatarWithInitial name={patient.name} />
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography level="title-lg" sx={{ fontWeight: 700 }}>{patient.name}</Typography>
                      {patient.pt_no && (
                        <Chip size="sm" variant="soft" color="primary" sx={{ fontWeight: 700, fontSize: '11px' }}>
                          MRD: {patient.pt_no}
                        </Chip>
                      )}
                      {getStatusChip(patient.therapyStatus)}
                    </Box>
                    <Typography level="body-xs" sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', color: 'text.secondary', mt: 0.5 }}>
                      <span><ConfirmationNumber sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.3 }} /> Token #{patient.tokenNo}</span>
                      <span>| Date: <b>{patient.date}</b></span>
                      <span>| Doctor: <b>{patient.doctorName}</b></span>
                      {patient.age && patient.age !== '—' && <span>| Age: <b>{patient.age}</b></span>}
                      {patient.gender && patient.gender !== '—' && <span>| Sex: <b>{patient.gender}</b></span>}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1.2, alignItems: 'center' }}>
                  <Button
                    variant="solid"
                    color="primary"
                    size="sm"
                    startDecorator={<Edit sx={{ fontSize: 16 }} />}
                    onClick={() => openAssignmentModal && openAssignmentModal(patient, false)}
                    sx={{
                      borderRadius: '20px',
                      fontWeight: 700,
                      px: 2,
                      py: 0.6,
                      boxShadow: 'xs',
                      '&:hover': { transform: 'translateY(-1px)', boxShadow: 'sm' }
                    }}
                  >
                    Edit Therapy
                  </Button>
                  <Button
                    variant="soft"
                    color="neutral"
                    size="sm"
                    startDecorator={<Description sx={{ fontSize: 16 }} />}
                    onClick={() => openAssignmentModal && openAssignmentModal(patient, true)}
                    sx={{
                      borderRadius: '20px',
                      fontWeight: 600,
                      px: 2,
                      py: 0.6,
                      '&:hover': { transform: 'translateY(-1px)' }
                    }}
                  >
                    View Summary
                  </Button>
                </Box>
              </Box>

              {patient.assignedTherapies?.length > 0 && (
                <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography level="body-xs" sx={{ fontWeight: 700 }}>Assigned Therapy Programs:</Typography>
                    {patient.assignedTherapies.map((t, idx) => {
                      const detail = patient.detailsList?.find(d => d.therapy_type_id === t || d.therapy_name === t || String(d.therapy_type_id) === String(t));
                      const statusText = detail?.therapy_status || '';
                      return (
                        <Chip key={idx} size="sm" variant="soft" color={statusText.toLowerCase().includes('completed') ? 'success' : statusText.toLowerCase().includes('incomplete') ? 'danger' : 'primary'} sx={{ fontWeight: 600 }}>
                          {getTherapyName(t)}{statusText ? ` (${statusText})` : ''}
                        </Chip>
                      );
                    })}
                    {patient.doctorNotes && (
                      <Typography level="body-xs" color="neutral" sx={{ ml: 1, fontStyle: 'italic' }}>
                        | Remarks: "{patient.doctorNotes}"
                      </Typography>
                    )}
                  </Box>


                </Box>
              )}
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}



