import React from 'react';
import { FormControl, FormLabel, Select, Option, FormHelperText } from '@mui/joy';
import { useDoctorEmployees } from '../../../commonApi/commonApi';

export default function DoctorEmployeeSelect({
  label = 'Select Doctor Employee',
  placeholder = 'Select Doctor Employee...',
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
  const { data: doctorEmpList = [], isLoading } = useDoctorEmployees();

  return (
    <FormControl error={Boolean(error)} required={required} sx={{ width: '100%', ...sx }}>
      {label && (
        <FormLabel sx={{ fontWeight: 600, mb: 0.5 }}>
          {label}
        </FormLabel>
      )}
      <Select
        size={size}
        placeholder={placeholder}
        value={value || null}
        disabled={disabled || isLoading}
        onChange={(e, val) => {
          if (!onChange) return;
          const selectedEmp = doctorEmpList.find(emp => Number(emp.em_id) === Number(val)) || null;
          onChange(val, selectedEmp);
        }}
        sx={{ borderRadius: '4px' }}
      >
        {includeAllOption && (
          <Option value="all" sx={{ fontWeight: 600 }}>
            {allOptionLabel}
          </Option>
        )}
        {doctorEmpList.map((emp) => (
          <Option key={emp.em_id} value={emp.em_id}>
            {emp.em_name} ({emp.em_no ? `Emp No: ${emp.em_no}` : `ID: ${emp.em_id}`})
          </Option>
        ))}
      </Select>
      {error && helperText && (
        <FormHelperText sx={{ fontSize: '11px' }}>{helperText}</FormHelperText>
      )}
    </FormControl>
  );
}
