import React, { useMemo } from 'react';
import {
  Card, Typography, Box, Grid, FormControl, FormLabel, Textarea, Button, Divider
} from '@mui/joy';
import { TextSnippet, ArrowBack, Print, CheckCircle } from '@mui/icons-material';
import DoctorEmployeeSelect from '../../Masters/DoctorEmployeeSelect';
import { useDoctorEmployees } from '../../../../commonApi/commonApi';

export default function ClinicalSummaryStep({
  form,
  handleInputChange,
  setCurrentStep,
  setIsPreviewOpen,
  handleSubmit,
  isSubmitting = false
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
    <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
      <Typography level="title-md" startDecorator={<TextSnippet color="primary" />} sx={{ fontWeight: 800, mb: 1 }}>
        5. Clinical Summary & Doctor Sign-off
      </Typography>
      <Typography level="body-xs" color="neutral" sx={{ mb: 3 }}>
        Provide final recommendations, therapeutic plan, and examiner sign-off.
      </Typography>

      <Grid container spacing={3}>
        <Grid xs={12}>
          <FormControl required>
            <FormLabel sx={{ fontWeight: 700 }}>Action Plan & Summary Comments</FormLabel>
            <Textarea
              minRows={4}
              placeholder="Enter clinical summary, recommendations, and action plan..."
              value={form.comments}
              onChange={e => handleInputChange('comments', e.target.value)}
              sx={{ borderRadius: 'md' }}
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

      <Divider sx={{ my: 3 }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Button variant="outlined" color="neutral" startDecorator={<ArrowBack />} onClick={() => setCurrentStep && setCurrentStep(3)}>
          Back
        </Button>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="soft"
            color="neutral"
            startDecorator={<Print />}
            onClick={() => setIsPreviewOpen && setIsPreviewOpen(true)}
          >
            Print Preview
          </Button>
          <Button
            variant="solid"
            color="success"
            loading={isSubmitting}
            disabled={isSubmitting}
            startDecorator={<CheckCircle />}
            onClick={handleSubmit}
            sx={{ fontWeight: 700 }}
          >
            Save Developmental Form
          </Button>
        </Box>
      </Box>
    </Card>
  );
}
