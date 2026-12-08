import React from 'react';
import VsmsForm from './VsmsForm';
import { Box } from '@mui/joy';

export default function VsmsPage() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header Banner */}


      {/* Embedded Form View */}
      <VsmsForm />
    </Box>
  );
}
