import React from 'react';
import { FormControl, Typography, Select, Option, FormHelperText } from '@mui/joy';
import { useTherapyDoctorMappings } from '../../../commonApi/commonApi';

export default function DoctorMappingSelect({
  label = 'Select Doctor Mapping',
  placeholder = 'Select Doctor Mapping...',
  value = null,
  onChange,
  error = false,
  helperText = '',
  required = false,
  size = 'sm',
  disabled = false,
  includeAllOption = false,
  allOptionLabel = 'All Doctors / General OPD',
  sx = {}
}) {
  const { data: doctorMappingsList = [], isLoading } = useTherapyDoctorMappings();

  return (
    <FormControl error={Boolean(error)} required={required} sx={{ width: '100%', ...sx }}>
      {label && (
        <Typography level="body-xs" sx={{ fontWeight: 600, mb: 0.5 }}>
          {label}
        </Typography>
      )}
      <Select
        size={size}
        placeholder={placeholder}
        value={value || null}
        disabled={disabled || isLoading}
        onChange={(e, val) => onChange && onChange(val)}
        sx={{ borderRadius: '4px' }}
      >
        {includeAllOption && (
          <Option value="all" sx={{ fontWeight: 600 }}>
            {allOptionLabel}
          </Option>
        )}

        {/* Mapped Doctors from therapy_doctor_mapping table */}
        {doctorMappingsList.map((dm) => {
          const docName = dm.do_name || dm.em_name || `Emp #${dm.em_id}`;
          const docCode = dm.do_code || '—';
          const labelText = `${docName} (${docCode})`;

          return (
            <Option key={dm.doc_map_slno} value={dm.doc_map_slno}>
              {labelText}
            </Option>
          );
        })}
      </Select>
      {error && helperText && (
        <FormHelperText sx={{ fontSize: '11px' }}>{helperText}</FormHelperText>
      )}
    </FormControl>
  );
}
