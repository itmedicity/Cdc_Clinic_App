import React from 'react';
import DoctorMappingSelect from '../../Masters/DoctorMappingSelect';

export default function PhysicianFilter({ selectedDoctorId = 'all', setSelectedDoctorId }) {
  return (
    <DoctorMappingSelect
      label="Select Doctor Employee"
      placeholder="Select Doctor Employee..."
      value={selectedDoctorId}
      onChange={(val) => setSelectedDoctorId && setSelectedDoctorId(val)}
      includeAllOption
      allOptionLabel="All Doctors / General OPD"
      size="md"
    />
  );
}
