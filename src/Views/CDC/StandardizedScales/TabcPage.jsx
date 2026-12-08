import React from 'react';
import TabcForm from './TabcForm';
import { Box } from '@mui/joy';

export default function TabcPage() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <TabcForm />
    </Box>
  );
}
