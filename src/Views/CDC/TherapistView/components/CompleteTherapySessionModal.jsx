import React from 'react';
import {
  Modal, ModalDialog, ModalClose, Typography, Box, Sheet,
  FormControl, FormLabel, Textarea, Select, Option, Input, Button
} from '@mui/joy';
import { TaskAlt, Description } from '@mui/icons-material';

export default function CompleteTherapySessionModal({
  open = false,
  onClose,
  activePatient,
  activeTherapy = null,
  formObservation = '',
  setFormObservation,
  formResponse = 'Cooperative & Engaged',
  setFormResponse,
  formNextVisit = '',
  setFormNextVisit,
  formRemarks = '',
  setFormRemarks,
  handleSaveSummary,
  isSavingSummary = false
}) {
  const isCompleted = activeTherapy?.therapy_status === 'Completed';

  return (
    <Modal open={open} onClose={onClose}>
      <ModalDialog sx={{ width: { xs: '90vw', sm: 480 }, borderRadius: 'xl', p: 3 }}>
        <ModalClose />
        <Typography
          level="h4"
          startDecorator={isCompleted ? <Description color="primary" /> : <TaskAlt color="success" />}
          sx={{ fontWeight: 800, mb: 1 }}
        >
          {isCompleted ? 'Therapy Session Summary' : 'Complete Therapy Session'}
        </Typography>

        {activePatient && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <Sheet variant="soft" color={isCompleted ? 'primary' : 'success'} sx={{ p: 2, borderRadius: 'lg' }}>
              <Typography level="title-md" sx={{ fontWeight: 700 }}>{activePatient.name}</Typography>
              <Typography level="body-xs">
                Token: #{activePatient.tokenNo} | Program: {activeTherapy ? activeTherapy.therapyName : activePatient.assignedTherapies?.join(', ')}
              </Typography>
            </Sheet>

            <FormControl required>
              <FormLabel sx={{ fontWeight: 700 }}>Therapist Observations</FormLabel>
              <Textarea
                minRows={3}
                placeholder="Describe motor control, exercises performed, focus, or milestones..."
                value={formObservation}
                onChange={(e) => setFormObservation && setFormObservation(e.target.value)}
                sx={{ borderRadius: 'md' }}
              />
            </FormControl>

            <FormControl required>
              <FormLabel sx={{ fontWeight: 700 }}>Patient Response Level</FormLabel>
              <Select
                value={formResponse}
                onChange={(e, val) => setFormResponse && setFormResponse(val)}
                sx={{ borderRadius: 'md' }}
              >
                <Option value="Cooperative & Engaged">Cooperative & Engaged</Option>
                <Option value="Receptive but Fatigues Quickly">Receptive but Fatigues Quickly</Option>
                <Option value="Resistive / Requires High Motivation">Resistive / Requires High Motivation</Option>
                <Option value="Excellent Focus and Physical Effort">Excellent Focus & Physical Effort</Option>
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel sx={{ fontWeight: 700 }}>Next Suggested Session Date</FormLabel>
              <Input
                type="date"
                value={formNextVisit}
                onChange={(e) => setFormNextVisit && setFormNextVisit(e.target.value)}
                sx={{ borderRadius: 'md' }}
              />
            </FormControl>

            <FormControl>
              <FormLabel sx={{ fontWeight: 700 }}>Home Instructions / Remarks</FormLabel>
              <Textarea
                minRows={2}
                placeholder="Exercises or behavioral guidelines for parents..."
                value={formRemarks}
                onChange={(e) => setFormRemarks && setFormRemarks(e.target.value)}
                sx={{ borderRadius: 'md' }}
              />
            </FormControl>

            <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 1 }}>
              <Button variant="outlined" color="neutral" onClick={onClose} sx={{ borderRadius: 'md' }}>
                Cancel
              </Button>
              <Button
                variant="solid"
                color={isCompleted ? 'primary' : 'success'}
                loading={isSavingSummary}
                disabled={isSavingSummary}
                onClick={handleSaveSummary}
                sx={{ borderRadius: 'md', color: '#fff', fontWeight: 700 }}
              >
                {isCompleted ? 'Update Summary' : 'Save & Complete Session'}
              </Button>
            </Box>
          </Box>
        )}
      </ModalDialog>
    </Modal>
  );
}
