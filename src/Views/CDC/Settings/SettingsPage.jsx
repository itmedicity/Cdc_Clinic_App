import React from 'react';
import { Box } from '@mui/joy';
import MasterManagementPage from '../Masters/MasterManagementPage';

export default function SettingsPage() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5, pb: 4 }}>

      <MasterManagementPage />
    </Box>
  );
}
