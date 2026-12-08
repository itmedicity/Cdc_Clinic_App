import React from 'react';
import {
  Modal, ModalDialog, ModalClose, Typography, Box, Sheet, Grid,
  Button, FormControl, FormLabel, Textarea, Divider, Chip
} from '@mui/joy';
import { AccessibilityNew, CheckCircle, Cancel, AccessTime, Edit, Description } from '@mui/icons-material';
import { useTherapyTypes } from '../../../../commonApi/commonApi';

export default function PatientClinicalSummaryModal({
  modalOpen = false,
  setModalOpen,
  selectedPatient,
  viewOnly = false,
  setViewOnly,
  selectedTherapies = [],
  setSelectedTherapies,
  doctorNotes = '',
  setDoctorNotes,
  handleSaveAssignment,
  isSavingAssignment = false
}) {
  // Fetch therapy types dynamically from database (therapy_types table)
  const { data: therapyTypes = [] } = useTherapyTypes();
  const activeTherapyTypes = therapyTypes.filter(t => t.is_active === 1 || t.is_active === undefined);

  const toggleTherapy = (tObj) => {
    if (!setSelectedTherapies) return;
    const typeId = tObj.therapy_type_id;
    const typeName = tObj.therapy_name;
    const isSelected = selectedTherapies.some(
      t => String(t) === String(typeId) || String(t).trim().toLowerCase() === String(typeName).trim().toLowerCase()
    );

    if (isSelected) {
      setSelectedTherapies(selectedTherapies.filter(
        t => String(t) !== String(typeId) && String(t).trim().toLowerCase() !== String(typeName).trim().toLowerCase()
      ));
    } else {
      setSelectedTherapies([...selectedTherapies, typeId]);
    }
  };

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
      return <Chip size="sm" variant="soft" color="danger" startDecorator={<Cancel sx={{ fontSize: 13 }} />}>Not Completed / Incomplete</Chip>;
    }
    if (s === 'ongoing' || s === 'in session' || s === 'in-progress') {
      return <Chip size="sm" variant="soft" color="primary" startDecorator={<AccessTime sx={{ fontSize: 13 }} />}>Ongoing / In Progress</Chip>;
    }
    return <Chip size="sm" variant="soft" color="warning" startDecorator={<AccessTime sx={{ fontSize: 13 }} />}>Pending</Chip>;
  };

  return (
    <Modal open={modalOpen} onClose={() => setModalOpen && setModalOpen(false)}>
      <ModalDialog sx={{ width: { xs: '90vw', sm: 580 }, maxHeight: '85vh', overflowY: 'auto', borderRadius: 'xl', p: 3 }}>
        <ModalClose />
        <Typography level="h4" startDecorator={viewOnly ? <Description color="primary" /> : <Edit color="primary" />} sx={{ fontWeight: 800, mb: 1 }}>
          {viewOnly ? 'Patient Clinical & Therapy Summary' : (selectedPatient?.therapyRequired ? 'Edit Therapy Assignment' : 'Assign Therapy')}
        </Typography>

        {selectedPatient && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <Sheet variant="soft" sx={{ p: 2, borderRadius: 'lg' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}>
                <Box>
                  <Typography level="title-md" sx={{ fontWeight: 800 }}>
                    {selectedPatient.name} {selectedPatient.pt_no && `(MRD: ${selectedPatient.pt_no})`}
                  </Typography>
                  <Typography level="body-xs" sx={{ color: 'text.secondary', mt: 0.5 }}>
                    Token #{selectedPatient.tokenNo} | Date: {selectedPatient.date} | Doctor: {selectedPatient.doctorName}
                  </Typography>
                  <Typography level="body-xs" sx={{ color: 'text.secondary', mt: 0.3 }}>
                    Age: {selectedPatient.age} | Sex: {selectedPatient.gender}
                  </Typography>
                </Box>
                {viewOnly && (
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography level="body-xs" color="neutral" sx={{ mb: 0.5, fontWeight: 600 }}>Overall Therapy Status:</Typography>
                    {getStatusChip(selectedPatient.therapyStatus)}
                  </Box>
                )}
              </Box>
            </Sheet>

            {!viewOnly ? (
              <>
                <FormControl>
                  <FormLabel sx={{ fontWeight: 700 }}>Select / Add Therapy Programs</FormLabel>
                  <Typography level="body-xs" color="neutral" sx={{ mb: 1 }}>
                    Assigned therapies are highlighted below. Click any unselected program to add it, or click an assigned program to remove it.
                  </Typography>
                  <Grid container spacing={1}>
                    {activeTherapyTypes.map(t => {
                      const isSelected = selectedTherapies.some(
                        st => String(st) === String(t.therapy_type_id) || String(st).trim().toLowerCase() === String(t.therapy_name).trim().toLowerCase()
                      );

                      return (
                        <Grid xs={6} key={t.therapy_type_id}>
                          <Button
                            fullWidth
                            size="sm"
                            variant={isSelected ? 'solid' : 'outlined'}
                            color={isSelected ? 'primary' : 'neutral'}
                            onClick={() => toggleTherapy(t)}
                            sx={{ borderRadius: 'md', justifyContent: 'flex-start', fontWeight: isSelected ? 700 : 500 }}
                          >
                            {isSelected ? '✓ ' : '+ '}{t.therapy_name}
                          </Button>
                        </Grid>
                      );
                    })}
                  </Grid>
                </FormControl>

                <FormControl>
                  <FormLabel sx={{ fontWeight: 700 }}>Doctor Remarks / Guidelines</FormLabel>
                  <Textarea
                    minRows={3}
                    placeholder="Enter remarks or clinical guidelines..."
                    value={doctorNotes}
                    onChange={(e) => setDoctorNotes && setDoctorNotes(e.target.value)}
                    sx={{ borderRadius: 'md' }}
                  />
                </FormControl>

                <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 1 }}>
                  <Button variant="outlined" color="neutral" onClick={() => setModalOpen && setModalOpen(false)} sx={{ borderRadius: 'md' }}>
                    Cancel
                  </Button>
                  <Button
                    variant="solid"
                    color="primary"
                    loading={isSavingAssignment}
                    disabled={isSavingAssignment}
                    onClick={handleSaveAssignment}
                    sx={{ borderRadius: 'md', fontWeight: 700 }}
                  >
                    Save Therapy Assignment
                  </Button>
                </Box>
              </>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                  Assigned Therapy Programs ({selectedPatient.detailsList?.length || selectedPatient.assignedTherapies?.length || 0})
                </Typography>

                {selectedPatient.detailsList && selectedPatient.detailsList.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {selectedPatient.detailsList.map((detail, idx) => (
                      <Sheet key={idx} variant="outlined" sx={{ p: 1.5, borderRadius: 'md', bgcolor: 'background.surface' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography level="title-sm" sx={{ fontWeight: 700 }}>
                            {getTherapyName(detail.therapy_type_id || detail.therapy_name)}
                          </Typography>
                          {getStatusChip(detail.therapy_status)}
                        </Box>

                        {detail.therapist_name && (
                          <Typography level="body-xs" color="neutral">
                            Therapist: <b>{detail.therapist_name}</b> {detail.room_name && `(${detail.room_name})`}
                          </Typography>
                        )}

                        {detail.therapist_observation && (
                          <Typography level="body-xs" sx={{ mt: 0.5, fontStyle: 'italic', color: 'text.secondary' }}>
                            Observation: "{detail.therapist_observation}"
                          </Typography>
                        )}
                        {detail.patient_response && (
                          <Typography level="body-xs" color="neutral">
                            Response: <b>{detail.patient_response}</b>
                          </Typography>
                        )}
                      </Sheet>
                    ))}
                  </Box>
                ) : (
                  <Typography level="body-sm">
                    {selectedPatient.assignedTherapies?.map(getTherapyName).join(', ') || 'None'}
                  </Typography>
                )}

                <Divider />
                <Typography level="title-sm" sx={{ fontWeight: 700 }}>Doctor Guidelines / Remarks</Typography>
                <Typography level="body-sm" sx={{ fontStyle: 'italic', bgcolor: 'background.level1', p: 1.5, borderRadius: 'md' }}>
                  "{selectedPatient.doctorNotes || 'No custom guidelines provided.'}"
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    startDecorator={<Edit />}
                    onClick={() => setViewOnly && setViewOnly(false)}
                    sx={{ borderRadius: 'md', fontWeight: 650 }}
                  >
                    Edit Therapy & Remarks
                  </Button>
                  <Button variant="solid" color="neutral" onClick={() => setModalOpen && setModalOpen(false)} sx={{ borderRadius: 'md' }}>
                    Close
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        )}
      </ModalDialog>
    </Modal>
  );
}


