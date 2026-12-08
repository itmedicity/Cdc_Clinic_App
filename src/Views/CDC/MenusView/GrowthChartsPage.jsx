import React from 'react';
import GrowthChartsView from '../GrowthChart/GrowthChartsView';
import { Box } from '@mui/joy';

export default function GrowthChartsPage() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <GrowthChartsView />
    </Box>
  );
}
