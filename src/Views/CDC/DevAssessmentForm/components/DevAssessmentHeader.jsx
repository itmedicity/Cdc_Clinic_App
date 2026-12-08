import React from 'react';
import { Box, Sheet, Typography, Avatar, Button } from '@mui/joy';
import { AccessibilityNew, History, EditNote } from '@mui/icons-material';

export default function DevAssessmentHeader({ activeSubTab = 0, setActiveSubTab }) {
  return (
    <Box
      sx={{
        position: 'sticky',
        top: { xs: -8, sm: -12, md: -16 },
        zIndex: 100,
        bgcolor: 'background.appBody',
        pt: { xs: 1, sm: 1.5, md: 2 },
        mt: { xs: -1, sm: -1.5, md: -2 },
        pb: 0.5
      }}
    >
      <Sheet
        variant="solid"
        color="primary"
        invertedColors
        sx={{
          p: { xs: 1.25, sm: 1.5, md: 2, lg: 2.25, xl: 2.5 },
          borderRadius: 'xl',
          background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 50%, #0F172A 100%)',
          boxShadow: 'md'
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 } }}>
            <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.15)', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, borderRadius: 'lg' }}>
              <AccessibilityNew sx={{ fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 }, color: '#FFFFFF' }} />
            </Avatar>
            <Box>
              <Typography level="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' }, lineHeight: 1.2 }}>
                Developmental Assessment Form
              </Typography>
              <Typography level="body-xs" sx={{ opacity: 0.9, color: '#E2E8F0', fontSize: { xs: '0.72rem', sm: '0.78rem', md: '0.82rem', lg: '0.88rem', xl: '0.92rem' }, mt: 0.2 }}>
                Pediatric developmental reassessment, birth history, standardized scale matrix, and growth metrics.
              </Typography>
            </Box>
          </Box>

          {setActiveSubTab && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="sm"
                variant={activeSubTab === 0 ? 'solid' : 'soft'}
                color="primary"
                startDecorator={<EditNote />}
                onClick={() => setActiveSubTab(0)}
                sx={{ borderRadius: 'md', fontWeight: 700 }}
              >
                Developmental Assessment Form
              </Button>
              <Button
                size="sm"
                variant={activeSubTab === 1 ? 'solid' : 'soft'}
                color="primary"
                startDecorator={<History />}
                onClick={() => setActiveSubTab(1)}
                sx={{ borderRadius: 'md', fontWeight: 700 }}
              >
                View Inserted Forms
              </Button>
            </Box>
          )}
        </Box>
      </Sheet>
    </Box>
  );
}
