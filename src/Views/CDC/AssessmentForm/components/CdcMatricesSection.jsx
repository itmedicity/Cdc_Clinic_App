import React from 'react';
import {
  Box, Typography, Card, Grid, Checkbox, Badge, Textarea, FormLabel, FormControl, Input
} from '@mui/joy';
import { ListAlt } from '@mui/icons-material';

const CDC_SCALES = [
  { key: 'tdsc', sn: 1, label: 'TDSC Scale', desc: 'Trivandrum Developmental Screening Chart (for children 0-6 years)', showMilestones: true },
  { key: 'lest', sn: 2, label: 'LEST Scale', desc: 'Language Evaluation Scale Trivandrum (speech acquisition indicators)', showMilestones: true },
  { key: 'ddst', sn: 3, label: 'DDST Scale', desc: 'Denver Developmental Screening Test (fine, gross, social scales)', showMilestones: false },
  { key: 'vsms', sn: 4, label: 'VSMS', desc: 'Vineland Social Maturity Scale (social age & social quotient)', showMilestones: false },
  { key: 'tabc', sn: 5, label: 'TABC Scoring', desc: 'Temperament Assessment Battery for Children (inattentive/activity parameters)', showMilestones: false },
  { key: 'mchat', sn: 6, label: 'M-CHAT Screening', desc: 'Modified Checklist for Autism in Toddlers (sensory/social risk scores)', showMilestones: false },
  { key: 'bowelBladder', sn: 7, label: 'Bowel & Bladder Habits', desc: 'Toilet training developmental milestones and night control', showMilestones: false },
  { key: 'sleep', sn: 8, label: 'Sleep Assessment', desc: 'Sleep cycle timing, restlessness, disturbances', showMilestones: false },
  { key: 'adl', sn: 9, label: 'ADL Assessment', desc: 'Activities of Daily Living (feeding, dressing, basic motor skills)', showMilestones: false },
  { key: 'others', sn: 10, label: 'Other Screenings', desc: 'Custom clinical assessment scales and diagnostic metrics', showMilestones: false }
];

export default function CdcMatricesSection({
  form,
  handleAssessmentChange,
  handleInputChange
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
      <Box>
        <Typography level="title-md" startDecorator={<ListAlt color="primary" />} sx={{ fontWeight: 700 }}>
          Developmental Assessments & CDC Scales
        </Typography>
        <Typography level="body-xs" color="neutral" sx={{ mt: 0.5 }}>
          Enable specific assessments to fill in details, scores, and milestones.
        </Typography>
      </Box>

      {/* Expandable Assessment Cards list */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {CDC_SCALES.map(item => {
          const val = form.assessments[item.key] || { active: false, grading: '', headControl: '', sitting: '', standing: '' };
          return (
            <Card
              key={item.key}
              variant="outlined"
              sx={{
                p: 2.5,
                borderRadius: 'lg',
                bgcolor: val.active ? 'background.level1' : 'background.surface',
                borderColor: val.active ? 'primary.solidBg' : 'divider',
                transition: 'all 0.25s ease-in-out',
                boxShadow: val.active ? 'sm' : 'none'
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap' }}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Checkbox
                    checked={val.active}
                    onChange={(e) => handleAssessmentChange && handleAssessmentChange(item.key, 'active', e.target.checked)}
                    size="md"
                    color="primary"
                  />
                  <Box>
                    <Typography level="title-sm" sx={{ color: 'text.primary', fontWeight: 700 }}>
                      {item.sn}. {item.label}
                    </Typography>
                    <Typography level="body-xs" sx={{ mt: 0.2, color: 'text.secondary' }}>
                      {item.desc}
                    </Typography>
                  </Box>
                </Box>

                <Badge
                  color={val.active ? 'primary' : 'neutral'}
                  variant={val.active ? 'solid' : 'soft'}
                  size="sm"
                  sx={{ borderRadius: 'sm' }}
                >
                  {val.active ? 'ACTIVE' : 'INACTIVE'}
                </Badge>
              </Box>

              {/* Unfolds if active */}
              {val.active && (
                <Box sx={{ mt: 2.5, pt: 2.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Grid container spacing={2}>
                    <Grid xs={12} sm={4}>
                      <FormControl required>
                        <FormLabel sx={{ fontWeight: 600, color: 'text.primary' }}>Grading / Result Status</FormLabel>
                        <Input
                          size="sm"
                          placeholder="e.g. Delayed / Normal"
                          value={val.grading}
                          onChange={(e) => handleAssessmentChange && handleAssessmentChange(item.key, 'grading', e.target.value)}
                          sx={{ borderRadius: 'md', bgcolor: 'background.surface', color: 'text.primary' }}
                        />
                      </FormControl>
                    </Grid>

                    <Grid xs={12} sm={8}>
                      {item.showMilestones ? (
                        <Box>
                          <FormLabel sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>Acquisition Ages (Head / Sit / Stand)</FormLabel>
                          <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Input
                              size="sm"
                              placeholder="Head Control"
                              value={val.headControl}
                              onChange={(e) => handleAssessmentChange && handleAssessmentChange(item.key, 'headControl', e.target.value)}
                              sx={{ flex: 1, borderRadius: 'md', bgcolor: 'background.surface', color: 'text.primary' }}
                            />
                            <Input
                              size="sm"
                              placeholder="Sitting"
                              value={val.sitting}
                              onChange={(e) => handleAssessmentChange && handleAssessmentChange(item.key, 'sitting', e.target.value)}
                              sx={{ flex: 1, borderRadius: 'md', bgcolor: 'background.surface', color: 'text.primary' }}
                            />
                            <Input
                              size="sm"
                              placeholder="Standing"
                              value={val.standing}
                              onChange={(e) => handleAssessmentChange && handleAssessmentChange(item.key, 'standing', e.target.value)}
                              sx={{ flex: 1, borderRadius: 'md', bgcolor: 'background.surface', color: 'text.primary' }}
                            />
                          </Box>
                        </Box>
                      ) : (
                        <FormControl>
                          <FormLabel sx={{ fontWeight: 600, color: 'text.primary' }}>Clinical Assessment Notes</FormLabel>
                          <Input
                            size="sm"
                            placeholder="Enter test score details or developmental parameters..."
                            value={val.headControl}
                            onChange={(e) => handleAssessmentChange && handleAssessmentChange(item.key, 'headControl', e.target.value)}
                            sx={{ borderRadius: 'md', bgcolor: 'background.surface', color: 'text.primary' }}
                          />
                        </FormControl>
                      )}
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Card>
          );
        })}
      </Box>

      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg', mt: 1 }}>
        <FormControl>
          <FormLabel sx={{ fontWeight: 700, mb: 1 }}>Other Assessment Findings & Details</FormLabel>
          <Textarea
            minRows={2.5}
            placeholder="Detail developmental findings, general play observations, behavioral notes..."
            value={form.otherAssessmentsNotes}
            onChange={(e) => handleInputChange('otherAssessmentsNotes', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5 }}
          />
        </FormControl>
      </Card>
    </Box>
  );
}
