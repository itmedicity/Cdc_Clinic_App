import React from 'react';
import { Box, Card, Typography, Button, Divider, Chip } from '@mui/joy';
import { Replay, History, Visibility, Person, CalendarToday } from '@mui/icons-material';

export default function CompletenessTracker({
  completeness = 0,
  INITIAL_FORM_STATE,
  setForm,
  setFormSection
}) {
  return (
    <Box
      sx={{
        width: { xs: '100%', md: 310 },
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        height: '100%',
        overflowY: 'auto',
        flexShrink: 0,
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
        '-ms-overflow-style': 'none'
      }}
    >
      {/* 1. Completeness Tracker Card */}
      <Card variant="outlined" sx={{ borderRadius: 'lg', p: 2.5, bgcolor: 'background.surface', textAlign: 'center', boxShadow: 'sm' }}>
        <Typography level="title-md" sx={{ fontWeight: 800, mb: 1.5 }}>
          Completeness Tracker
        </Typography>

        <Box sx={{ position: 'relative', display: 'inline-flex', mx: 'auto', mb: 1.5 }}>
          <Box
            sx={{
              width: 84,
              height: 84,
              borderRadius: '50%',
              background: `conic-gradient(#1DD1A1 0% ${completeness}%, #e2e8f0 ${completeness}% 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05)'
            }}
          >
            <Box sx={{ width: 70, height: 70, borderRadius: '50%', bgcolor: 'background.surface', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography level="h3" sx={{ fontWeight: 800 }}>
                {completeness}%
              </Typography>
            </Box>
          </Box>
        </Box>

        <Typography level="body-xs" color="neutral" sx={{ mb: 1.5, fontWeight: 500 }}>
          Completeness percentage of assessment fields.
        </Typography>

        <Button
          size="sm"
          variant="outlined"
          color="danger"
          onClick={() => {
            if (window.confirm('Reset the entire form fields?')) {
              setForm && setForm(INITIAL_FORM_STATE);
              setFormSection && setFormSection(0);
            }
          }}
          sx={{ borderRadius: 'md', width: '100%', justifyContent: 'center' }}
        >
          Clear Form Data
        </Button>
      </Card>
    </Box>
  );
}
