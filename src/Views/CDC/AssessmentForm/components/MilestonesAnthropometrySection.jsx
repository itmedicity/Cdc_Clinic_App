import React from 'react';
import {
  Box, Typography, Button, Card, Grid, Textarea, FormLabel, FormControl,
  Input, Divider
} from '@mui/joy';
import { MedicalInformation, FitnessCenter, Info } from '@mui/icons-material';

const MILESTONE_FIELDS = [
  { key: 'grossMotor', label: 'Gross Motor', desc: 'Walking, running, head support' },
  { key: 'fineMotor', label: 'Fine Motor', desc: 'Pincer grasp, block stacking' },
  { key: 'language', label: 'Language / Speech', desc: 'Vocabulary, gestures, phrases' },
  { key: 'personalSocial', label: 'Personal - Social', desc: 'Smiling, interactive play' }
];

export default function MilestonesAnthropometrySection({
  form,
  handleInputChange,
  handleMilestoneChange
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>

      {/* Developmental Milestones Tracker */}
      <Card variant="soft" color="neutral" sx={{ p: 2.5, borderRadius: 'lg', border: '1px solid', borderColor: 'divider' }}>
        <Typography level="title-sm" startDecorator={<MedicalInformation color="primary" />} sx={{ fontWeight: 700, mb: 2 }}>
          Developmental Milestones Status
        </Typography>

        <Grid container spacing={2.5}>
          {MILESTONE_FIELDS.map(milestone => {
            const status = form.milestones[milestone.key];
            return (
              <Grid xs={12} sm={6} key={milestone.key}>
                <Card
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 'lg',
                    bgcolor: 'background.surface',
                    borderLeft: '5px solid',
                    borderLeftColor:
                      status === 'Normal' ? '#2ecc71' :
                        status === 'Delayed' ? '#f1c40f' : '#e74c3c',
                    boxShadow: 'xs'
                  }}
                >
                  <Box>
                    <Typography level="title-sm" sx={{ fontWeight: 700 }}>{milestone.label}</Typography>
                    <Typography level="body-xs" color="neutral" sx={{ mt: 0.5 }}>{milestone.desc}</Typography>
                  </Box>

                  <Divider sx={{ my: 1.5 }} />

                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {['Normal', 'Delayed', 'Significantly Delayed'].map(st => {
                      const isSelected = status === st;
                      return (
                        <Button
                          key={st}
                          size="xs"
                          variant={isSelected ? 'solid' : 'plain'}
                          color={
                            st === 'Normal' ? 'success' :
                              st === 'Delayed' ? 'warning' : 'danger'
                          }
                          onClick={() => handleMilestoneChange && handleMilestoneChange(milestone.key, st)}
                          sx={{
                            flex: 1,
                            fontSize: '10px',
                            py: 0.5,
                            borderRadius: 'md',
                            fontWeight: isSelected ? 700 : 500,
                            bgcolor: isSelected ? undefined : 'transparent',
                            border: isSelected ? 'none' : '1px solid',
                            borderColor: 'rgba(0,0,0,0.06)'
                          }}
                        >
                          {st.split(' ')[0]}
                        </Button>
                      );
                    })}
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Card>

      {/* Development History */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <FormControl>
          <FormLabel sx={{ fontWeight: 700, mb: 1 }}>Development History</FormLabel>
          <Textarea
            minRows={3}
            placeholder="Detail developmental history, milestone onset ages, developmental regressions, speech/social milestones..."
            value={form.developmentHistory}
            onChange={(e) => handleInputChange('developmentHistory', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5 }}
          />
        </FormControl>
      </Card>

      {/* Family History */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <FormControl>
          <FormLabel sx={{ fontWeight: 700, mb: 1 }}>Family History (O/E)</FormLabel>
          <Textarea
            minRows={2.5}
            placeholder="Consanguineous marriage, sibling delays, inherited neuro-cognitive conditions, learning disabilities..."
            value={form.familyHistory}
            onChange={(e) => handleInputChange('familyHistory', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5 }}
          />
        </FormControl>
      </Card>

      {/* Examination Findings */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <FormControl>
          <FormLabel sx={{ fontWeight: 700, mb: 1 }}>Examination Findings</FormLabel>
          <Textarea
            minRows={2.5}
            placeholder="Detail specific physical and clinical examination findings..."
            value={form.examinationFindingsNotes || (Array.isArray(form.examinationFindings) ? form.examinationFindings.join(', ') : form.examinationFindings || '')}
            onChange={(e) => {
              handleInputChange('examinationFindingsNotes', e.target.value);
              handleInputChange('examinationFindings', e.target.value);
            }}
            sx={{ borderRadius: 'md', p: 1.5 }}
          />
        </FormControl>
      </Card>

      {/* Anthropometry Inputs */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <Typography level="title-sm" startDecorator={<FitnessCenter color="primary" />} sx={{ fontWeight: 700, mb: 2 }}>
          Anthropometry & Physical Growth
        </Typography>

        <Grid container spacing={2.5}>
          <Grid xs={12} sm={4}>
            <FormControl>
              <FormLabel sx={{ fontWeight: 600 }}>Weight (kg)</FormLabel>
              <Input
                type="number"
                placeholder="e.g. 12.5"
                value={form.weightKg}
                onChange={(e) => handleInputChange('weightKg', e.target.value)}
                endDecorator={<Typography level="body-xs" color="neutral" sx={{ fontWeight: 'bold' }}>kg</Typography>}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>

          <Grid xs={12} sm={4}>
            <FormControl>
              <FormLabel sx={{ fontWeight: 600 }}>Height / Length (cm)</FormLabel>
              <Input
                type="number"
                placeholder="e.g. 92"
                value={form.heightCm}
                onChange={(e) => handleInputChange('heightCm', e.target.value)}
                endDecorator={<Typography level="body-xs" color="neutral" sx={{ fontWeight: 'bold' }}>cm</Typography>}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>

          <Grid xs={12} sm={4}>
            <FormControl>
              <FormLabel sx={{ fontWeight: 600 }}>HC (Head Circumference)</FormLabel>
              <Input
                type="number"
                placeholder="e.g. 48.5"
                value={form.hcCm}
                onChange={(e) => handleInputChange('hcCm', e.target.value)}
                endDecorator={<Typography level="body-xs" color="neutral" sx={{ fontWeight: 'bold' }}>cm</Typography>}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>
        </Grid>

        {/* Visual metric calculation display */}
        {(form.weightKg && form.heightCm) && (
          <Box sx={{ mt: 2.5, bgcolor: 'primary.softBg', p: 1.5, borderRadius: 'md', display: 'flex', alignItems: 'center', gap: 1, border: '1px solid', borderColor: 'primary.outlinedBorder' }}>
            <Info sx={{ color: 'primary.plainColor', fontSize: 18 }} />
            <Typography level="body-xs" sx={{ color: 'primary.plainColor', fontWeight: 600 }}>
              Estimated Body Mass Index (BMI): <strong>{((form.weightKg / Math.pow(form.heightCm / 100, 2))).toFixed(1)}</strong> kg/m²
            </Typography>
          </Box>
        )}
      </Card>
    </Box>
  );
}
