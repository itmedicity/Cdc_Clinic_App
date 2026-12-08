import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/joy';

export default function CurrentTimeClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box
      sx={{
        textAlign: 'right',
        bgcolor: 'background.level1',
        px: 2,
        py: 0.8,
        borderRadius: '10px',
        border: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}
    >
      <Typography
        level="title-md"
        color="primary"
        sx={{
          fontWeight: 900,
          fontFamily: 'monospace',
          lineHeight: 1.1,
          fontSize: '1.25rem'
        }}
      >
        {time.toLocaleTimeString()}
      </Typography>
      <Typography
        level="body-xs"
        color="neutral"
        sx={{
          fontWeight: 700,
          fontSize: '0.7rem',
          mt: 0.2,
          whiteSpace: 'nowrap'
        }}
      >
        {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
      </Typography>
    </Box>
  );
}
