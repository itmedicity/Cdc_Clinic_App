import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Input, Checkbox,
  FormControl, FormHelperText, Grid, Select, Option
} from '@mui/joy';
import {
  Save, DragIndicator
} from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useTherapyDoctorMappings, useOracleDoctors } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';
import DoctorEmployeeSelect from './DoctorEmployeeSelect';

export default function DoctorMappingMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    doc_map_slno: null,
    em_id: '',
    em_no: '',
    do_name: '',
    do_code: '',
    status: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    em_id: '',
    do_code: ''
  });

  // Fetch Doctor Mappings list & Oracle Doctors list
  const { data: mappingsList = [], isLoading: loading } = useTherapyDoctorMappings();
  const { data: oracleDoctors = [], isLoading: loadingOracle } = useOracleDoctors();

  // Columns for MasterTableCommon
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 60 },
    { header: 'Emp No', render: (row) => row.em_no || row.em_id || '—', width: 90 },
    { header: 'Employee Name', render: (row) => row.do_name || row.em_name || `Emp #${row.em_id}`, fontWeight: 600 },
    { header: 'Doctor Code', render: (row) => row.do_code || '—', fontWeight: 600 },
    { header: 'Status', align: 'center', width: 80, render: (row) => row.status === 1 ? 'Active' : 'Inactive' }
  ];

  const resetForm = () => {
    setEditMode(false);
    setFormData({
      doc_map_slno: null,
      em_id: '',
      em_no: '',
      do_name: '',
      do_code: '',
      status: 1
    });
    setFormErrors({ em_id: '', do_code: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setFormData({
      doc_map_slno: item.doc_map_slno,
      em_id: item.em_id || '',
      em_no: item.em_no || '',
      do_name: item.do_name || item.em_name || '',
      do_code: item.do_code || '',
      status: item.status !== undefined ? item.status : 1
    });
    setFormErrors({ em_id: '', do_code: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { em_id: '', do_code: '' };

    if (!formData.em_id) {
      errors.em_id = 'Please select a Doctor Employee';
      isValid = false;
    }
    if (!formData.do_code || !String(formData.do_code).trim()) {
      errors.do_code = 'Please select a Doctor Code';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      const payload = {
        em_id: Number(formData.em_id),
        do_name: formData.do_name ? String(formData.do_name).trim() : null,
        do_code: String(formData.do_code).trim(),
        status: formData.status ? 1 : 0,
        created_by: EmpauthId(),
        edited_by: EmpauthId()
      };

      if (editMode) {
        payload.doc_map_slno = formData.doc_map_slno;
        const response = await axioslogin.patch('/therapydoctormapping', payload);

        if (response.data && response.data.success === 1) {
          succesNofity('Doctor Mapping updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyDoctorMappings'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update doctor mapping');
        }
      } else {
        const response = await axioslogin.post('/therapydoctormapping', payload);

        if (response.data && response.data.success === 1) {
          succesNofity('Doctor Mapping created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyDoctorMappings'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create doctor mapping');
        }
      }
    } catch (err) {
      console.error('Error saving doctor mapping:', err);
      errorNofity('An error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet
      variant="outlined"
      sx={{
        borderRadius: '4px',
        bgcolor: isDark ? 'background.surface' : '#FFFFFF',
        borderColor: isDark ? 'neutral.outlinedBorder' : '#CBD5E1',
        boxShadow: 'sm',
        overflow: 'hidden'
      }}
    >
      {/* Top Header */}
      <Box
        sx={{
          bgcolor: isDark ? 'background.level2' : '#F8FAFC',
          borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
          px: 2,
          py: 1,
          display: 'flex',
          alignItems: 'center',
          justify: 'space-between'
        }}
      >
        <Typography level="title-sm" sx={{ fontWeight: 700, color: isDark ? 'text.primary' : '#0F172A' }}>
          Doctor Code Mapping Master
        </Typography>
      </Box>

      {/* Main Content Area */}
      <Box sx={{ p: 2 }}>
        <Grid container spacing={2}>

          {/* Left Form Panel */}
          <Grid xs={12} md={4} lg={4}>
            <Box
              component="form"
              onSubmit={handleSubmit}
              sx={{
                p: 2,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E2E8F0',
                borderRadius: '4px',
                bgcolor: isDark ? 'background.level1' : '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                gap: 2
              }}
            >
              {/* Doctor Employee Dropdown Component */}
              <DoctorEmployeeSelect
                label="Select Doctor Employee"
                value={formData.em_id || null}
                onChange={(val, selectedEmp) => {
                  setFormData({
                    ...formData,
                    em_id: val,
                    em_no: selectedEmp?.em_no || formData.em_no || '',
                    do_name: formData.do_name || selectedEmp?.em_name || ''
                  });
                  if (formErrors.em_id) setFormErrors({ ...formErrors, em_id: '' });
                }}
                error={Boolean(formErrors.em_id)}
                helperText={formErrors.em_id}
                required
              />

              {/* Doctor Code / Oracle HIS Doctor Select Dropdown */}
              <FormControl error={Boolean(formErrors.do_code)} required>
                <Typography level="body-xs" sx={{ fontWeight: 600, mb: 0.5 }}>
                  Select Doctor Code
                </Typography>
                <Select
                  size="sm"
                  placeholder="Select Doctor Code..."
                  value={formData.do_code || null}
                  disabled={loadingOracle}
                  onChange={(e, val) => {
                    const selectedDoc = oracleDoctors.find(
                      d => String(d.DO_CODE || d.do_code) === String(val)
                    );
                    const docName = selectedDoc?.DOC_NAME || selectedDoc?.do_name || selectedDoc?.doctor_name || '';
                    setFormData({
                      ...formData,
                      do_code: val || '',
                      do_name: docName || formData.do_name || ''
                    });
                    if (formErrors.do_code) setFormErrors({ ...formErrors, do_code: '' });
                  }}
                  sx={{ borderRadius: '4px' }}
                >
                  {formData.do_code && !oracleDoctors.some(d => String(d.DO_CODE || d.do_code) === String(formData.do_code)) && (
                    <Option value={formData.do_code}>
                      {formData.do_name ? `${formData.do_name} (${formData.do_code})` : formData.do_code}
                    </Option>
                  )}
                  {oracleDoctors.map((doc, index) => {
                    const code = doc.DO_CODE || doc.do_code;
                    const name = doc.DOC_NAME || doc.do_name || doc.doctor_name || '';
                    const label = name && code ? `${name} (${code})` : (name || code || '');

                    return (
                      <Option key={`doc-${code}-${index}`} value={code}>
                        {label}
                      </Option>
                    );
                  })}
                </Select>
                {formErrors.do_code && (
                  <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.do_code}</FormHelperText>
                )}
              </FormControl>

              {/* Status Checkbox */}
              <FormControl>
                <Checkbox
                  size="sm"
                  label="Active Status"
                  checked={formData.status === 1}
                  onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 1 : 0 })}
                  sx={{ color: isDark ? 'text.primary' : '#334155', fontSize: '13px' }}
                />
              </FormControl>

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Button
                  type="submit"
                  variant="solid"
                  color="primary"
                  size="sm"
                  startDecorator={<Save />}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  sx={{ borderRadius: '4px', fontWeight: 600, flex: 1 }}
                >
                  {editMode ? 'Update' : 'Save'}
                </Button>

                {editMode && (
                  <Button size="sm" variant="plain" color="neutral" onClick={resetForm}>
                    Cancel Edit
                  </Button>
                )}
              </Box>
            </Box>
          </Grid>

          {/* Right Data Table Panel */}
          <Grid xs={12} md={8} lg={8}>
            <MasterTableCommon
              columns={columns}
              data={mappingsList}
              loading={loading}
              onEdit={handleEditClick}
              emptyMessage="No doctor mapping records available."
            />
          </Grid>

        </Grid>
      </Box>
    </Sheet>
  );
}
