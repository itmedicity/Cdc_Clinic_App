import React, { useState } from 'react';
import TdscForm from './TdscForm';
import { Box, Sheet, Typography, Avatar, Button } from '@mui/joy';
import { History } from '@mui/icons-material';

export default function TdscPage() {
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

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
            background: 'linear-gradient(135deg, #15803D 0%, #16A34A 50%, #0F172A 100%)',
            boxShadow: 'md'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 } }}>
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, borderRadius: 'lg' }}>
                <Typography sx={{ fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.5rem', lg: '1.6rem' } }}>📈</Typography>
              </Avatar>
              <Box>
                <Typography level="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' } }}>
                  Trivandrum Developmental Screening Chart (TDSC)
                </Typography>
              </Box>
            </Box>

            <Button
              variant="solid"
              color="warning"
              size="md"
              startDecorator={<History />}
              onClick={() => setIsHistoryModalOpen(true)}
              sx={{
                fontWeight: 800,
                borderRadius: 'xl',
                boxShadow: 'md',
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #D97706 0%, #B45309 100%)'
                }
              }}
            >
              Previous Visit History Modal
            </Button>
          </Box>
        </Sheet>
      </Box>

      {/* Embedded Form View */}
      <TdscForm isHistoryModalOpen={isHistoryModalOpen} setIsHistoryModalOpen={setIsHistoryModalOpen} />
    </Box>
  );
}

