import React from 'react';
import { Box, Sheet, Typography, Avatar, Button, Chip } from '@mui/joy';
import { MedicalServices, Sync } from '@mui/icons-material';

export default function DoctorHeaderBanner({ onFetchOracle, isSyncing, lastSyncTime }) {
  return (
    <Sheet
      variant="solid"
      color="primary"
      invertedColors
      sx={{
        p: { xs: 1.25, sm: 1.5, md: 2, lg: 2.25, xl: 2.5 },
        borderRadius: 'xl',
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #2563EB 100%)',
        boxShadow: 'md'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75, md: 2 } }}>
          <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.15)', width: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, height: { xs: 34, sm: 38, md: 42, lg: 46, xl: 50 }, borderRadius: 'lg' }}>
            <MedicalServices sx={{ fontSize: { xs: 18, sm: 20, md: 22, lg: 24, xl: 26 }, color: '#FFFFFF' }} />
          </Avatar>
          <Box>
            <Typography level="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.2rem', lg: '1.35rem', xl: '1.5rem' }, lineHeight: 1.2 }}>
              Doctor View & Consultation Dashboard
            </Typography>
            <Typography level="body-xs" sx={{ opacity: 0.9, color: '#E2E8F0', fontSize: { xs: '0.72rem', sm: '0.78rem', md: '0.82rem', lg: '0.88rem', xl: '0.92rem' }, mt: 0.2 }}>
              Manage physician OPD queues & review patient clinical records
            </Typography>
          </Box>
        </Box>

        {onFetchOracle && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            {lastSyncTime && (
              <Chip size="sm" variant="soft" color="neutral" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.8rem' }, color: '#F1F5F9', bgcolor: 'rgba(255, 255, 255, 0.12)' }}>
                Last Synced: Today at {lastSyncTime}
              </Chip>
            )}
            <Button
              size="sm"
              variant="solid"
              color="primary"
              startDecorator={<Sync sx={{ fontSize: { xs: 16, sm: 18, md: 20 } }} />}
              loading={isSyncing}
              disabled={isSyncing}
              onClick={onFetchOracle}
              // sx={{ fontWeight: 700, borderRadius: 'md', bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' }, fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.85rem' } }}
              sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.8rem' }, color: '#F1F5F9', bgcolor: 'rgba(255, 255, 255, 0.12)' }}
            >
              Fetch OPD Data
            </Button>
          </Box>
        )}
      </Box>
    </Sheet>
  );
}

