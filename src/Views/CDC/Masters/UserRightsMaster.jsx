import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Input, Checkbox, Select, Option,
  FormControl, FormHelperText, Grid
} from '@mui/joy';
import {
  Save, DragIndicator
} from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useTherapyUserRights, useCdcMenuMaster } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';
import DoctorEmployeeSelect from './DoctorEmployeeSelect';

export default function UserRightsMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    user_slno: null,
    em_id: '',
    menuslno: '',
    status: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    em_id: '',
    menuslno: ''
  });

  // Fetch Therapy User Rights list & CDC Menus (sub_module_slno = 32)
  const { data: rightsList = [], isLoading: loading } = useTherapyUserRights();
  const { data: menuList = [] } = useCdcMenuMaster();

  // Columns for MasterTableCommon
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 60 },
    { header: 'Emp No', render: (row) => row.em_no || row.em_id || '—', width: 90 },
    { header: 'Employee Name', render: (row) => row.em_name || `Emp #${row.em_id}`, fontWeight: 600 },
    { header: 'Menu Name', render: (row) => row.menu_name || `Menu #${row.menuslno}`, fontWeight: 600 },
    { header: 'Status', align: 'center', width: 80, render: (row) => row.status === 1 ? 'Active' : 'Inactive' }
  ];

  const resetForm = () => {
    setEditMode(false);
    setFormData({
      user_slno: null,
      em_id: '',
      menuslno: '',
      status: 1
    });
    setFormErrors({ em_id: '', menuslno: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setFormData({
      user_slno: item.user_slno,
      em_id: item.em_id || '',
      menuslno: item.menuslno || '',
      status: item.status !== undefined ? item.status : 1
    });
    setFormErrors({ em_id: '', menuslno: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { em_id: '', menuslno: '' };

    if (!formData.em_id) {
      errors.em_id = 'Please select an Employee';
      isValid = false;
    }
    if (!formData.menuslno || isNaN(formData.menuslno)) {
      errors.menuslno = 'Valid Menu selection is required';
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
        menuslno: Number(formData.menuslno),
        status: formData.status ? 1 : 0
      };

      if (editMode) {
        payload.user_slno = formData.user_slno;
        payload.edited_by = EmpauthId();
        const response = await axioslogin.patch('/therapyuserrights', payload);

        if (response.data && response.data.success === 1) {
          succesNofity('User Rights updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyUserRights'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update user rights');
        }
      } else {
        payload.created_by = EmpauthId();
        const response = await axioslogin.post('/therapyuserrights', payload);

        if (response.data && response.data.success === 1) {
          succesNofity('User Rights created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyUserRights'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create user rights');
        }
      }
    } catch (err) {
      console.error('Error saving user rights:', err);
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
            User Rights Master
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
              {/* Doctor Employee Dropdown Component */}
              <DoctorEmployeeSelect
                label="Select Employee"
                value={formData.em_id || null}
                onChange={(val) => {
                  setFormData({ ...formData, em_id: val });
                  if (formErrors.em_id) setFormErrors({ ...formErrors, em_id: '' });
                }}
                error={Boolean(formErrors.em_id)}
                helperText={formErrors.em_id}
                required
              />

              {/* Select Menu Dropdown */}
              <FormControl error={Boolean(formErrors.menuslno)} required>
                <Typography level="body-xs" sx={{ fontWeight: 600, mb: 0.5 }}>
                  Select Menu
                </Typography>
                <Select
                  size="sm"
                  placeholder="Select Menu..."
                  value={formData.menuslno || null}
                  onChange={(e, val) => {
                    setFormData({ ...formData, menuslno: val });
                    if (formErrors.menuslno) setFormErrors({ ...formErrors, menuslno: '' });
                  }}
                  sx={{ borderRadius: '4px' }}
                >
                  {menuList.map((m) => (
                    <Option key={m.menu_slno} value={m.menu_slno}>
                      {m.menu_name}
                    </Option>
                  ))}
                </Select>
                {formErrors.menuslno && (
                  <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.menuslno}</FormHelperText>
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
              data={rightsList}
              loading={loading}
              onEdit={handleEditClick}
              emptyMessage="No user rights records available."
            />
          </Grid>

        </Grid>
      </Box>
    </Sheet>
  );
}
