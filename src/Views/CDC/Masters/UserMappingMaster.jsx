import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Checkbox, FormControl, Grid
} from '@mui/joy';
import {
  Save, DragIndicator
} from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useTherapyUserMappings } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';
import DoctorEmployeeSelect from './DoctorEmployeeSelect';
import DoctorMapSelect from './DoctorMapSelect';

export default function UserMappingMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    usr_map_slno: null,
    doc_map_slno: '',
    map_emp_id: '',
    status: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    doc_map_slno: '',
    map_emp_id: ''
  });

  // Fetch User Mappings list
  const { data: userMappingsList = [], isLoading: loading } = useTherapyUserMappings();

  // Columns for MasterTableCommon
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 60 },
    { header: 'Doctor (Emp Name / Code)', render: (row) => `${row.doctor_name || 'Doctor'} (Code: ${row.do_code || '—'})`, fontWeight: 600 },
    { header: 'Mapped User Employee', render: (row) => `${row.mapped_user_name || `Emp #${row.map_emp_id}`} (Emp No: ${row.mapped_user_emp_no || '—'})` },
    { header: 'Status', align: 'center', width: 80, render: (row) => row.status === 1 ? 'Active' : 'Inactive' }
  ];

  const resetForm = () => {
    setEditMode(false);
    setFormData({
      usr_map_slno: null,
      doc_map_slno: '',
      map_emp_id: '',
      status: 1
    });
    setFormErrors({ doc_map_slno: '', map_emp_id: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setFormData({
      usr_map_slno: item.usr_map_slno,
      doc_map_slno: item.doc_map_slno || '',
      map_emp_id: item.map_emp_id || '',
      status: item.status !== undefined ? item.status : 1
    });
    setFormErrors({ doc_map_slno: '', map_emp_id: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { doc_map_slno: '', map_emp_id: '' };

    if (!formData.doc_map_slno) {
      errors.doc_map_slno = 'Please select a Doctor Mapping';
      isValid = false;
    }
    if (!formData.map_emp_id) {
      errors.map_emp_id = 'Please select a Mapped User Employee';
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
        doc_map_slno: Number(formData.doc_map_slno),
        map_emp_id: Number(formData.map_emp_id),
        status: formData.status ? 1 : 0,
        created_by: EmpauthId(),
        edited_by: EmpauthId()
      };

      if (editMode) {
        payload.usr_map_slno = formData.usr_map_slno;
        const response = await axioslogin.patch('/therapyusermapping', payload);

        if (response.data && response.data.success === 1) {
          succesNofity('User Mapping updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyUserMappings'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update user mapping');
        }
      } else {
        const response = await axioslogin.post('/therapyusermapping', payload);

        if (response.data && response.data.success === 1) {
          succesNofity('User Mapping created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyUserMappings'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create user mapping');
        }
      }
    } catch (err) {
      console.error('Error saving user mapping:', err);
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <DragIndicator sx={{ color: isDark ? 'text.secondary' : '#64748B', fontSize: 18 }} />
          <Typography level="title-sm" sx={{ fontWeight: 700, color: isDark ? 'text.primary' : '#334155', fontSize: '14px' }}>
            User Mapping Master
          </Typography>
        </Box>
      </Box>

      {/* Main Split Layout */}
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
              {/* Doctor Mapping Dropdown Component */}
              <DoctorMapSelect
                label="Select Doctor Mapping"
                value={formData.doc_map_slno || null}
                onChange={(val) => {
                  setFormData({ ...formData, doc_map_slno: val });
                  if (formErrors.doc_map_slno) setFormErrors({ ...formErrors, doc_map_slno: '' });
                }}
                error={Boolean(formErrors.doc_map_slno)}
                helperText={formErrors.doc_map_slno}
                required
              />

              {/* Mapped User Employee Dropdown Component */}
              <DoctorEmployeeSelect
                label="Select Mapped User Employee"
                value={formData.map_emp_id || null}
                onChange={(val) => {
                  setFormData({ ...formData, map_emp_id: val });
                  if (formErrors.map_emp_id) setFormErrors({ ...formErrors, map_emp_id: '' });
                }}
                error={Boolean(formErrors.map_emp_id)}
                helperText={formErrors.map_emp_id}
                required
              />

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
              data={userMappingsList}
              loading={loading}
              onEdit={handleEditClick}
              emptyMessage="No user mapping records available."
            />
          </Grid>

        </Grid>
      </Box>
    </Sheet>
  );
}
