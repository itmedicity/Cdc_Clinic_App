import React from 'react';
import {
  Card, Typography, Box, Grid, FormControl, FormLabel, Input, Button
} from '@mui/joy';
import { LineWeight, ArrowBack, ArrowForward } from '@mui/icons-material';

export default function GrowthMetricsStep({
  form,
  handleInputChange,
  setCurrentStep
}) {
  return (
    <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
      <Typography level="title-md" startDecorator={<LineWeight color="primary" />} sx={{ fontWeight: 800, mb: 1 }}>
        4. Growth & Anthropometric Metrics
      </Typography>
      <Typography level="body-xs" color="neutral" sx={{ mb: 3 }}>
        Record child's growth measurements and CDC percentile grading.
      </Typography>

      <Grid container spacing={3}>
        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel>Weight (kg)</FormLabel>
            <Input
              type="number"
              step="0.1"
              placeholder="Enter weight in kg"
              value={form.weight}
              onChange={e => handleInputChange('weight', e.target.value)}
              endDecorator="kg"
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel>Height / Length (cm)</FormLabel>
            <Input
              type="number"
              step="0.1"
              placeholder="Enter height / length in cm"
              value={form.heightLength}
              onChange={e => handleInputChange('heightLength', e.target.value)}
              endDecorator="cm"
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel>Head Circumference (cm)</FormLabel>
            <Input
              type="number"
              step="0.1"
              placeholder="Enter head circumference in cm"
              value={form.headCircumference}
              onChange={e => handleInputChange('headCircumference', e.target.value)}
              endDecorator="cm"
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6}>
          <FormControl>
            <FormLabel>CDC Grading / Percentile</FormLabel>
            <Input
              placeholder="Enter CDC percentile grading"
              value={form.cdcGrading}
              onChange={e => handleInputChange('cdcGrading', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6}>
          <FormControl>
            <FormLabel>At Angles / Joint Range</FormLabel>
            <Input
              placeholder="Enter posture angles / joint mobility"
              value={form.atAngles}
              onChange={e => handleInputChange('atAngles', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button variant="outlined" color="neutral" startDecorator={<ArrowBack />} onClick={() => setCurrentStep && setCurrentStep(2)}>
          Back
        </Button>
        <Button variant="solid" color="primary" endDecorator={<ArrowForward />} onClick={() => setCurrentStep && setCurrentStep(4)}>
          Proceed to Clinical Summary
        </Button>
      </Box>
    </Card>
  );
}
