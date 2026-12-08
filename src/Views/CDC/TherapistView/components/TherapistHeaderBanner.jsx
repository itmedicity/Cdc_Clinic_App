import React from 'react';
import { Box, Sheet, Typography, Avatar, Chip } from '@mui/joy';
import { Psychology, AccessTime } from '@mui/icons-material';

export default function TherapistHeaderBanner({ activeCount = 0 }) {
  return (
    <Sheet
      variant="solid"
      color="primary"
      invertedColors
      sx={{
        p: { xs: 1.25, sm: 1.5, md: 2, lg: 2.25, xl: 2.5 },
        borderRadius: 'xl',
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #0284C7 100%)',
        boxShadow: 'md'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 } }}>
          <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.15)', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, borderRadius: 'lg' }}>
            <Psychology sx={{ fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 }, color: '#FFFFFF' }} />
          </Avatar>
          <Box>
            <Typography level="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' }, lineHeight: 1.2 }}>
              Therapist View & Worklist
            </Typography>
            <Typography level="body-xs" sx={{ opacity: 0.9, color: '#E2E8F0', fontSize: { xs: '0.72rem', sm: '0.78rem', md: '0.82rem', lg: '0.88rem', xl: '0.92rem' }, mt: 0.2 }}>
              Assign therapists and therapy rooms to patients, manage ongoing sessions, and record summaries.
            </Typography>
          </Box>
        </Box>
        <Chip color="info" variant="soft" size="sm" startDecorator={<AccessTime sx={{ fontSize: { xs: 14, sm: 16 } }} />} sx={{ fontWeight: 700, fontSize: { xs: '0.72rem', sm: '0.78rem', md: '0.82rem' } }}>
          {activeCount} Assigned Patient(s)
        </Chip>
      </Box>
    </Sheet>
  );
}
