import React from 'react';
import { Box } from '@mui/joy';
import { CDCProvider } from '../CDCContext';
import TokenTvDisplayPage from './TokenTvDisplayPage';

/**
 * Standalone Full-Screen Token TV Display Page for Hospital Waiting Room Monitors.
 * Rendered at standalone route (/tokentv or /token-tv-display) without any Sidebar.
 */
export default function StandaloneTokenTvPage() {
  return (
    <CDCProvider>
      <Box
        sx={{
          width: '100vw',
          minHeight: '100vh',
          bgcolor: 'background.appBody',
          color: 'text.primary',
          p: { xs: 2, sm: 3, md: 4 },
          boxSizing: 'border-box',
          overflowX: 'hidden'
        }}
      >
        <TokenTvDisplayPage />
      </Box>
    </CDCProvider>
  );
}
