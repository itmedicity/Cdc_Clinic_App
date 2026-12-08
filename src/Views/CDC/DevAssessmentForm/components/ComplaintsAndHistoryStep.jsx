import React from 'react';
import {
  Card, Typography, Box, Grid, FormControl, FormLabel, Textarea, Button, Checkbox, Chip
} from '@mui/joy';
import { ChildCare, FamilyRestroom, MedicalInformation, LocalHospital, AccessibilityNew, ArrowBack, ArrowForward } from '@mui/icons-material';
import { warningNofity } from '../../../Constant/Constant';

const COMPLAINT_SUGGESTIONS = [
  'Inattention', 'Speech regression', 'Screen time history', 'Delayed milestone onset',
  'Hyperactivity', 'Poor eye contact', 'Screentime exposure', 'Cartoon speech'
];

export default function ComplaintsAndHistoryStep({
  form,
  handleInputChange,
  handleCheckboxToggle,
  handleComplaintChipClick,
  setCurrentStep
}) {
  return (
    <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
      <Typography level="title-md" startDecorator={<ChildCare color="primary" />} sx={{ fontWeight: 800, mb: 2 }}>
        2. Presenting Complaints & Detailed Medical History
      </Typography>

      <Grid container spacing={3}>
        <Grid xs={12} md={4}>
          <Card variant="soft" color="neutral" sx={{ p: 2, height: '100%' }}>
            <Typography level="title-sm" sx={{ fontWeight: 700, mb: 1.5 }}>
              Checklist Indicators
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Checkbox
                label="Inattention"
                checked={form.inattention}
                onChange={() => handleCheckboxToggle && handleCheckboxToggle('inattention')}
              />
              <Checkbox
                label="Speech Regression"
                checked={form.speechRegression}
                onChange={() => handleCheckboxToggle && handleCheckboxToggle('speechRegression')}
              />
              <Checkbox
                label="h/o Screen Time"
                checked={form.screenTime}
                onChange={() => handleCheckboxToggle && handleCheckboxToggle('screenTime')}
              />
            </Box>
          </Card>
        </Grid>

        <Grid xs={12} md={8}>
          <FormControl required>
            <FormLabel>Presenting Complaints Details</FormLabel>
            <Textarea
              required
              minRows={3}
              placeholder="Enter presenting complaints details, onset age, severity..."
              value={form.presentingComplaints}
              onChange={e => handleInputChange('presentingComplaints', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mt: 1 }}>
              <Typography level="body-xs" sx={{ alignSelf: 'center', mr: 1, fontWeight: 700 }}>Quick Add:</Typography>
              {COMPLAINT_SUGGESTIONS.map(chip => (
                <Chip
                  key={chip}
                  size="sm"
                  variant={form.selectedComplaints.includes(chip) ? 'solid' : 'outlined'}
                  color="primary"
                  onClick={() => handleComplaintChipClick && handleComplaintChipClick(chip)}
                  sx={{ cursor: 'pointer' }}
                >
                  + {chip}
                </Chip>
              ))}
            </Box>
          </FormControl>
        </Grid>

        {/* 4 History Text Areas */}
        <Grid xs={12} sm={6}>
          <FormControl>
            <FormLabel startDecorator={<FamilyRestroom sx={{ fontSize: 16 }} />}>Family History</FormLabel>
            <Textarea
              minRows={2}
              placeholder="Enter family history (e.g., consanguinity, delays, hearing loss)..."
              value={form.familyHistory}
              onChange={e => handleInputChange('familyHistory', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6}>
          <FormControl>
            <FormLabel startDecorator={<MedicalInformation sx={{ fontSize: 16 }} />}>Birth History</FormLabel>
            <Textarea
              minRows={2}
              placeholder="Enter birth history (e.g., birth weight, gestation, delivery type)..."
              value={form.birthHistory}
              onChange={e => handleInputChange('birthHistory', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6}>
          <FormControl>
            <FormLabel startDecorator={<LocalHospital sx={{ fontSize: 16 }} />}>Medical History</FormLabel>
            <Textarea
              minRows={2}
              placeholder="Enter medical history (e.g., hospitalizations, seizures, surgeries)..."
              value={form.medicalHistory}
              onChange={e => handleInputChange('medicalHistory', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6}>
          <FormControl>
            <FormLabel startDecorator={<AccessibilityNew sx={{ fontSize: 16 }} />}>Developmental History</FormLabel>
            <Textarea
              minRows={2}
              placeholder="Enter developmental history (e.g., milestone progress, delays)..."
              value={form.developmentalHistory}
              onChange={e => handleInputChange('developmentalHistory', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button variant="outlined" color="neutral" startDecorator={<ArrowBack />} onClick={() => setCurrentStep && setCurrentStep(0)}>
          Back
        </Button>
        <Button
          variant="solid"
          color="primary"
          endDecorator={<ArrowForward />}
          onClick={() => {
            if (!form.presentingComplaints || !String(form.presentingComplaints).trim()) {
              warningNofity("Presenting Complaints Details is mandatory.");
              return;
            }
            setCurrentStep && setCurrentStep(2);
          }}
        >
          Proceed to Assessment Matrix
        </Button>
      </Box>
    </Card>
  );
}
