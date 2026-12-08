import React from 'react';
import { Button } from '@mui/joy';
import { Campaign } from '@mui/icons-material';

export default function CallNextToken({ handleCallNextToken }) {
  return (
    <Button
      size="md"
      variant="solid"
      color="primary"
      startDecorator={<Campaign sx={{ fontSize: 20 }} />}
      onClick={handleCallNextToken}
      sx={{
        fontWeight: 900,
        fontSize: '0.95rem',
        px: 2.5,
        py: 1,
        borderRadius: '10px',
        boxShadow: 'sm',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'scale(1.02)'
        }
      }}
    >
      📢 CALL NEXT TOKEN
    </Button>
  );
}
