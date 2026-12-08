import React from 'react';
import { Grid, Sheet, Typography } from '@mui/joy';
import TherapistWorklistCard from './TherapistWorklistCard';

export default function TherapistWorklistGrid({
  activeAssignments = [],
  therapistsList = [],
  roomsList = [],
  liveStatusList = [],
  onUpdateAllocation,
  onStartSingleTherapy,
  onPauseSingleTherapy,
  handleOpenCompleteModal,
  getStatusColor
}) {
  return (
    <Grid container spacing={2}>
      {activeAssignments.length === 0 ? (
        <Grid xs={12}>
          <Sheet sx={{ textAlign: 'center', p: 5, borderRadius: 'lg', bgcolor: 'background.surface' }}>
            <Typography level="body-lg" color="neutral">
              No active therapy assignments found in the database.
            </Typography>
          </Sheet>
        </Grid>
      ) : (
        activeAssignments.map(pt => (
          <Grid xs={12} key={pt.pt_no || pt.vsc_slno}>
            <TherapistWorklistCard
              pt={pt}
              allActiveAssignments={activeAssignments}
              therapistsList={therapistsList}
              roomsList={roomsList}
              liveStatusList={liveStatusList}
              onUpdateAllocation={onUpdateAllocation}
              onStartSingleTherapy={onStartSingleTherapy}
              onPauseSingleTherapy={onPauseSingleTherapy}
              handleOpenCompleteModal={handleOpenCompleteModal}
              getStatusColor={getStatusColor}
            />
          </Grid>
        ))
      )}
    </Grid>
  );
}
