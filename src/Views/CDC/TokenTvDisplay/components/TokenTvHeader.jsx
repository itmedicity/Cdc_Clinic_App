import React from 'react';
import { Card, Box, Typography } from '@mui/joy';
import CurrentTimeClock from './CurrentTimeClock';

export default function TokenTvHeader() {
  return (
    <Card
      variant="outlined"
      sx={{
        px: { xs: 2, md: 3 },
        py: 1.6,
        borderRadius: '16px',
        bgcolor: 'background.surface',
        borderColor: 'divider',
        boxShadow: 'sm',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        gap: 2,
        overflowX: 'auto'
      }}
    >
      {/* Left: Badges + Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
        <Box>
          <Typography
            level="h3"
            sx={{
              color: 'text.primary',
              fontWeight: 900,
              letterSpacing: '0.3px',
              fontSize: { xs: '1.1rem', md: '1.35rem' },
              whiteSpace: 'nowrap'
            }}
          >
            CHILD DEVELOPMENT CENTRE - THERAPY DISPATCH
          </Typography>
        </Box>
      </Box>

      {/* Right: CurrentTimeClock */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
        <CurrentTimeClock />
      </Box>
    </Card>
  );
}
