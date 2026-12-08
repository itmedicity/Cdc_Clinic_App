import React from 'react';
import { Card, Grid, Typography } from '@mui/joy';
import PhysicianFilter from './PhysicianFilter';
import SearchQueueInput from './SearchQueueInput';
import { useTherapyDoctorMappings, useOracleDoctors } from '../../../../commonApi/commonApi';

export default function DoctorFilterAndSearch({
  doctors = [],
  selectedDoctorId = 'all',
  setSelectedDoctorId,
  searchQuery = '',
  setSearchQuery,
  selectedDoctor
}) {
  const { data: doctorMappingsList = [] } = useTherapyDoctorMappings();
  const { data: oracleDoctors = [] } = useOracleDoctors();

  // console.log("doctorMappingsList:", doctorMappingsList);

  const selectedMapping = doctorMappingsList.find(
    d => String(d.doc_map_slno) === String(selectedDoctorId) || String(d.do_code) === String(selectedDoctorId)
  );

  // Find matching doctor in oracleDoctors if available by DO_CODE, do_code, or doc_code
  const matchedOracleDoc = oracleDoctors.find(
    d => String(d.DO_CODE || d.do_code || d.doc_code || d.id) === String(selectedMapping?.do_code || selectedDoctorId)
  );

  let displayName = 'All OPD Rooms';
  if (selectedDoctorId !== 'all') {
    const docCode = selectedMapping?.do_code || matchedOracleDoc?.DO_CODE || matchedOracleDoc?.do_code || matchedOracleDoc?.doc_code;
    const docName = matchedOracleDoc?.DOC_NAME || selectedMapping?.em_name || matchedOracleDoc?.doctor_name || matchedOracleDoc?.DOCTOR_NAME || selectedDoctor?.name;

    if (docName && docCode) {
      displayName = `${docName} (${docCode})`;
    } else if (docName) {
      displayName = docName;
    } else if (docCode) {
      displayName = docCode;
    } else {
      displayName = '—';
    }
  }

  return (
    <Card variant="outlined" sx={{ p: 2, borderRadius: 'lg', boxShadow: 'sm' }}>
      <Grid container spacing={2} alignItems="center">
        <Grid xs={12} sm={6} md={4}>
          <PhysicianFilter
            doctors={doctors}
            selectedDoctorId={selectedDoctorId}
            setSelectedDoctorId={setSelectedDoctorId}
            oracleDoctors={oracleDoctors}
          />
        </Grid>

        <Grid xs={12} sm={6} md={5}>
          <SearchQueueInput
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        </Grid>

        <Grid xs={12} sm={12} md={3} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
          <Typography level="body-xs" color="neutral">Selected Doctor Employee:</Typography>
          <Typography level="title-md" color="primary" sx={{ fontWeight: 700 }}>
            {displayName}
          </Typography>
        </Grid>
      </Grid>
    </Card>
  );
}
