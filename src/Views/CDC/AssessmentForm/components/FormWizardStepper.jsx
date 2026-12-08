import React from 'react';
import { Box, Typography } from '@mui/joy';

const STEPS = [
  { title: 'Demographics', icon: '1' },
  { title: 'Medical History', icon: '2' },
  { title: 'Milestones & Physics', icon: '3' },
  { title: 'CDC Matrices', icon: '4' },
  { title: 'Action Plan', icon: '5' }
];

export default function FormWizardStepper({ formSection = 0, setFormSection, stageCompletions = [] }) {
  return (
    <Box sx={{ display: 'flex', justifyItems: 'stretch', mb: 2, px: 2, gap: 1 }}>
      {STEPS.map((step, idx) => {
        const isActive = formSection === idx;
        const isCompleted = stageCompletions[idx];

        return (
          <Box
            key={idx}
            sx={{
              flex: 1,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative'
            }}
          >
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: isActive ? 'primary.solidBg' : isCompleted ? 'success.solidBg' : 'background.level3',
                color: isActive || isCompleted ? '#fff' : 'text.secondary',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                boxShadow: isActive ? '0 0 10px rgba(29, 209, 161, 0.4)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onClick={() => setFormSection && setFormSection(idx)}
            >
              {isCompleted ? '✓' : step.icon}
            </Box>
            <Typography
              level="body-xs"
              sx={{
                mt: 0.5,
                fontWeight: isActive ? 'bold' : 500,
                color: isActive ? 'primary.plainColor' : isCompleted ? 'success.plainColor' : 'text.secondary',
                display: { xs: 'none', sm: 'block' }
              }}
            >
              {step.title}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
