import React from 'react';
import DenverIIForm from './DenverIIForm';
import { Box, Sheet, Typography, Avatar } from '@mui/joy';

export default function DenverIIPage() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header Banner */}
      <Box
        sx={{
          position: 'sticky',
          top: { xs: -16, sm: -24, md: -32 },
          zIndex: 100,
          bgcolor: 'background.appBody',
          pt: { xs: 2, sm: 3, md: 4 },
          mt: { xs: -2, sm: -3, md: -4 },
          pb: 1
        }}
      >
        <Sheet
          variant="solid"
          color="primary"
          invertedColors
          sx={{
            p: { xs: 1, sm: 1, md: 2, lg: 2, xl: 2.5 },
            borderRadius: 'xl',
            background: 'linear-gradient(135deg, #3730A3 0%, #4F46E5 50%, #0F172A 100%)',
            boxShadow: 'md'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 } }}>
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, borderRadius: 'lg' }}>
                <Typography sx={{ fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.5rem', lg: '1.6rem' } }}>📊</Typography>
              </Avatar>
              <Box>
                <Typography level="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' } }}>
                  Denver II (DDST) Assessment Form
                </Typography>

              </Box>
            </Box>
          </Box>
        </Sheet>
      </Box>

      {/* Embedded Form View */}
      <DenverIIForm />
    </Box>
  );
}
