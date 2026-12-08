import React from 'react';
import {
  Box, Sheet, Typography, Button, Card, Badge, Avatar, Chip
} from '@mui/joy';
import {
  ConfirmationNumber, AccessibilityNew, CheckCircle, Edit
} from '@mui/icons-material';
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

const getStatusColor = (status) => {
  switch (status) {
    case 'Completed': return 'success';
    case 'Ongoing': return 'primary';
    case 'Waiting': return 'warning';
    case 'Pending': return 'danger';
    default: return 'neutral';
  }
};

export default function TodayPatientsList({
  todayPatients = [],
  openAssignmentModal,
  setTherapyNotRequired
}) {
  const { data: therapyTypes = [] } = useTherapyTypes();

  const getTherapyName = (item) => {
    if (typeof item === 'number' || !isNaN(Number(item))) {
      const found = therapyTypes.find(t => Number(t.therapy_type_id) === Number(item));
      return found ? found.therapy_name : `Therapy #${item}`;
    }
    return String(item);
  };

  if (todayPatients.length === 0) {
    return (
      <Sheet sx={{ textAlign: 'center', p: 5, borderRadius: 'lg', bgcolor: 'background.surface' }}>
        <Typography level="body-lg" color="neutral">No patient records found matching your current filter.</Typography>
      </Sheet>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {todayPatients.map(patient => (
        <Card
          key={patient.id}
          variant="outlined"
          sx={{
            p: 2.5,
            borderRadius: 'lg',
            borderLeft: '5px solid',
            borderLeftColor: patient.therapyRequired ? '#10B981' : '#CBD5E1',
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
                </Box>
                <Typography level="body-xs" sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', color: 'text.secondary', mt: 0.5 }}>
                  <span><ConfirmationNumber sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.3 }} /> Token #{patient.tokenNo}</span>
                  <span>| Doctor: <b>{patient.doctorName}</b></span>
                  {(patient.vsdDate || patient.date) && (
                    <span>| Date: <b>{patient.vsdDate || patient.date}</b></span>
                  )}
                  <span>| Age: <b>{patient.age}</b></span>
                  <span>| Sex: <b>{patient.gender}</b></span>
                  {patient.mobile && patient.mobile !== '—' && <span>| Phone: <b>{patient.mobile}</b></span>}
                  {patient.address && patient.address !== '—' && <span>| Loc: <b>{patient.address}</b></span>}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
              <Box>
                <Typography level="body-xs" color="neutral">Consultation Status</Typography>
                <Badge
                  color={patient.visitStatus === 'Completed' ? 'success' : patient.visitStatus === 'In-Consultation' ? 'primary' : 'warning'}
                  variant="soft"
                  size="md"
                  sx={{ mt: 0.5, borderRadius: 'md' }}
                >
                  {patient.visitStatus}
                </Badge>
              </Box>

              <Box>
                <Typography level="body-xs" color="neutral">Therapy Protocol</Typography>
                <Badge
                  color={getStatusColor(patient.therapyStatus)}
                  variant="soft"
                  size="md"
                  sx={{ mt: 0.5, borderRadius: 'md' }}
                >
                  {patient.therapyStatus === 'None' ? 'Not Required' : patient.therapyStatus}
                </Badge>
              </Box>

              <Box sx={{ display: 'flex', gap: 1 }}>
                {patient.therapyRequired ? (
                  <Button
                    size="sm"
                    variant="soft"
                    color="neutral"
                    disabled
                    startDecorator={<CheckCircle />}
                    sx={{ borderRadius: 'md', fontWeight: 650 }}
                  >
                    Therapy Assigned
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="solid"
                    color="primary"
                    startDecorator={<AccessibilityNew />}
                    onClick={() => openAssignmentModal && openAssignmentModal(patient, false)}
                    sx={{ borderRadius: 'md', fontWeight: 650 }}
                  >
                    Assign Therapy
                  </Button>
                )}
                {!patient.therapyRequired && (
                  <Button
                    size="sm"
                    variant="outlined"
                    color="neutral"
                    onClick={() => setTherapyNotRequired && setTherapyNotRequired(patient.id)}
                    sx={{ borderRadius: 'md' }}
                  >
                    No Therapy
                  </Button>
                )}
              </Box>
            </Box>
          </Box>

          {patient.assignedTherapies?.length > 0 && (
            <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography level="body-xs" sx={{ fontWeight: 700 }}>Assigned Therapies:</Typography>
                {patient.assignedTherapies.map((t, idx) => (
                  <Chip key={idx} size="sm" variant="soft" color="primary" sx={{ fontWeight: 600 }}>
                    {getTherapyName(t)}
                  </Chip>
                ))}
                {patient.assignedTherapist && (
                  <Typography level="body-xs" color="neutral" sx={{ ml: 1 }}>
                    | Therapist: <b>{patient.assignedTherapist}</b> ({patient.assignedRoom})
                  </Typography>
                )}
                {patient.doctorNotes && (
                  <Typography level="body-xs" color="neutral" sx={{ ml: 1, fontStyle: 'italic' }}>
                    | Remarks: "{patient.doctorNotes}"
                  </Typography>
                )}
              </Box>

              <Button
                size="sm"
                variant="outlined"
                color="primary"
                startDecorator={<Edit sx={{ fontSize: 16 }} />}
                onClick={() => openAssignmentModal && openAssignmentModal(patient, false)}
                sx={{ borderRadius: 'md', fontWeight: 650 }}
              >
                Edit Therapy
              </Button>
            </Box>
          )}
        </Card>
      ))}
    </Box>
  );
}

