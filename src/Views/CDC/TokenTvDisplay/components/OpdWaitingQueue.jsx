import React from 'react';
import { Card, Box, Typography, Grid, Chip, Button } from '@mui/joy';
import { ConfirmationNumber, VolumeUp } from '@mui/icons-material';

export default function OpdWaitingQueue({ waitingQueue = [], triggerTokenCall }) {
  return (
    <Card
      variant="outlined"
      sx={{
        bgcolor: 'background.surface',
        borderColor: 'divider',
        p: 2.5,
        borderRadius: 'xl',
        boxShadow: 'sm'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography level="title-md" startDecorator={<ConfirmationNumber color="primary" />} sx={{ fontWeight: 800 }}>
          OPD Waiting Queue ({waitingQueue.length} Patients Waiting)
        </Typography>
      </Box>

      {waitingQueue.length === 0 ? (
        <Box sx={{ p: 2, textAlign: 'center', bgcolor: 'background.level1', borderRadius: 'md', border: '1px solid', borderColor: 'divider' }}>
          <Typography level="body-sm" color="neutral" sx={{ fontStyle: 'italic' }}>
            All waiting tokens have been called to therapy rooms.
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {waitingQueue.map(p => (
            <Grid key={p.id} xs={12} sm={6} md={3}>
              <Card
                variant="soft"
                color="neutral"
                sx={{
                  p: 1.5,
                  borderRadius: 'md',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Chip size="sm" variant="solid" color="primary" sx={{ fontWeight: 900 }}>
                      TOKEN #{p.tokenNo}
                    </Chip>
                    <Typography level="body-xs" color="neutral">{p.assignedRoom || 'Therapy Room'}</Typography>
                  </Box>
                  <Typography level="title-md" sx={{ fontWeight: 800 }}>{p.name}</Typography>
                </Box>

                <Button
                  size="sm"
                  variant="solid"
                  color="primary"
                  startDecorator={<VolumeUp sx={{ fontSize: 16 }} />}
                  onClick={() => triggerTokenCall && triggerTokenCall(p.tokenNo, p.name, p.assignedRoom || 'Therapy Room 1')}
                  sx={{ mt: 1.5, width: '100%', fontWeight: 800, borderRadius: 'md' }}
                >
                  Call Now
                </Button>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Card>
  );
}
