import React, { useMemo } from 'react';
import {
  Box, Typography, Button, Card, Grid, Textarea, FormLabel, FormControl, Input
} from '@mui/joy';
import { LocalHospital } from '@mui/icons-material';
import DoctorEmployeeSelect from '../../Masters/DoctorEmployeeSelect';
import { useDoctorEmployees } from '../../../../commonApi/commonApi';

const IMPRESSION_SUGGESTIONS = [
  'Speech delay', 'Inattention', 'Understimulated', 'Social & Communication delay',
  'Developmental delay', 'Autistic features'
];

export default function ActionPlanSection({
  form,
  handleInputChange,
  handleImpressionChipClick
}) {
  const { data: doctorEmpList = [] } = useDoctorEmployees();

  // Resolve selected employee ID from form.em_id or match from examinerName for existing records
  const selectedEmId = useMemo(() => {
    if (form.em_id) {
      const match = doctorEmpList.find(e => Number(e.em_id) === Number(form.em_id));
      return match ? match.em_id : form.em_id;
    }
    if (form.examinerName) {
      const match = doctorEmpList.find(
        e => e.em_name?.trim().toLowerCase() === form.examinerName?.trim().toLowerCase()
      );
      return match ? match.em_id : null;
    }
    return null;
  }, [form.em_id, form.examinerName, doctorEmpList]);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>

      {/* Clinical Comments */}
      <Card variant="soft" color="neutral" sx={{ p: 2.5, borderRadius: 'lg', border: '1px solid', borderColor: 'divider' }}>
        <FormControl required>
          <FormLabel sx={{ fontWeight: 700, mb: 1 }}>Clinical Summary & Diagnostic Comments</FormLabel>
          <Textarea
            minRows={3.5}
            placeholder="Provide overall assessment feedback, diagnostic details, developmental progress..."
            value={form.comments}
            onChange={(e) => handleInputChange('comments', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5, bgcolor: 'background.surface' }}
          />
        </FormControl>
      </Card>

      {/* Clinical Diagnostic Impressions Textarea */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <FormControl required>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <FormLabel sx={{ fontWeight: 700, mb: 0 }}>Clinical Diagnostic Impressions</FormLabel>
            <Typography level="body-xs" color="neutral">Click tags to insert</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            {IMPRESSION_SUGGESTIONS.map(imp => (
              <Button
                key={imp}
                size="sm"
                variant="soft"
                color="neutral"
                onClick={() => handleImpressionChipClick && handleImpressionChipClick(imp)}
                sx={{ borderRadius: 'xl', fontSize: '11px', px: 1.5 }}
              >
                + {imp}
              </Button>
            ))}
          </Box>
          <Textarea
            minRows={3}
            placeholder="Enter clinical diagnostic impressions..."
            value={form.impressions}
            onChange={(e) => handleInputChange('impressions', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5, bgcolor: 'background.surface' }}
          />
        </FormControl>
      </Card>

      {/* Treatment Plan Textarea */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <FormControl required>
          <FormLabel sx={{ fontWeight: 700, mb: 1 }}>Treatment Plan</FormLabel>
          <Textarea
            minRows={3.5}
            placeholder="Specify treatment plan, prescribed therapies, medical management, home guidelines..."
            value={form.treatmentPlan}
            onChange={(e) => handleInputChange('treatmentPlan', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5, bgcolor: 'background.surface' }}
          />
        </FormControl>
      </Card>

      {/* Follow Up Section Textarea */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <FormControl required>
          <FormLabel sx={{ fontWeight: 700, mb: 1 }}>Follow Up</FormLabel>
          <Textarea
            minRows={2.5}
            placeholder="Specify follow up schedule, review instructions, next visit period..."
            value={form.followUp}
            onChange={(e) => handleInputChange('followUp', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5, bgcolor: 'background.surface' }}
          />
        </FormControl>
      </Card>

      {/* Physician verification details */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <Typography level="title-sm" startDecorator={<LocalHospital color="primary" />} sx={{ fontWeight: 700, mb: 2 }}>
          Examiner Attestation
        </Typography>
        <Grid container spacing={2.5} sx={{ mb: 2 }}>
          <Grid xs={12} sm={6}>
            <FormControl required>
              <FormLabel sx={{ fontWeight: 600 }}>Follow-up Date / Period</FormLabel>
              <Input
                type="date"
                value={form.followUpDate}
                onChange={(e) => handleInputChange('followUpDate', e.target.value)}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>
          <Grid xs={12} sm={6}>
            <DoctorEmployeeSelect
              label="Examiner / Physician Name"
              placeholder="Select Dr. / Examiner..."
              value={selectedEmId}
              onChange={(val, selectedEmp) => {
                handleInputChange('em_id', val || null);
                const docName = selectedEmp?.em_name || '';
                handleInputChange('examinerName', docName);
              }}
              required
              size="md"
            />
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
}
