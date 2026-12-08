import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Input, Checkbox, Textarea,
  FormControl, FormHelperText, Tooltip, Grid
} from '@mui/joy';
import {
  Save, DragIndicator
} from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useTherapyTypes } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';

export default function TherapyMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    therapy_type_id: null,
    therapy_name: '',
    description: '',
    is_active: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    therapy_name: ''
  });

  // Fetch Therapy Types using commonApi custom hook
  const { data: therapyList = [], isLoading: loading } = useTherapyTypes();

  // Column definitions for Common Master Table
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 60 },
    { header: 'Therapy Name', key: 'therapy_name', fontWeight: 600 },
    { header: 'Description', render: (row) => row.description || '—' },
    { header: 'Status', align: 'center', width: 80, render: (row) => row.is_active === 1 ? 'Yes' : 'No' }
  ];

  const resetForm = () => {
    setEditMode(false);
    setFormData({
      therapy_type_id: null,
      therapy_name: '',
      description: '',
      is_active: 1
    });
    setFormErrors({ therapy_name: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setFormData({
      therapy_type_id: item.therapy_type_id,
      therapy_name: item.therapy_name || '',
      description: item.description || '',
      is_active: item.is_active !== undefined ? item.is_active : 1
    });
    setFormErrors({ therapy_name: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { therapy_name: '' };

    if (!formData.therapy_name.trim()) {
      errors.therapy_name = 'Therapy Name is required';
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
      if (editMode) {
        const response = await axioslogin.patch('/therapytype', {
          therapy_type_id: formData.therapy_type_id,
          therapy_name: formData.therapy_name.trim(),
          description: formData.description ? formData.description.trim() : '',
          is_active: formData.is_active ? 1 : 0,
          edited_by: EmpauthId()
        });

        if (response.data && response.data.success === 1) {
          succesNofity('Therapy Type updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyTypes'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update therapy type');
        }
      } else {
        const response = await axioslogin.post('/therapytype', {
          therapy_name: formData.therapy_name.trim(),
          description: formData.description ? formData.description.trim() : '',
          is_active: formData.is_active ? 1 : 0,
          created_by: EmpauthId()
        });

        if (response.data && response.data.success === 1) {
          succesNofity('Therapy Type created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyTypes'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create therapy type');
        }
      }
    } catch (err) {
      console.error('Error saving therapy type:', err);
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
            Therapy Master
          </Typography>
        </Box>
      </Box>

      {/* Main Split Layout */}
      <Box sx={{ p: 2 }}>
        <Grid container spacing={2}>

          {/* Left Form Panel */}
          <Grid xs={12} md={4} lg={3.5}>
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
              <FormControl error={Boolean(formErrors.therapy_name)} required>
                <Input
                  size="sm"
                  placeholder="Therapy Name"
                  value={formData.therapy_name}
                  onChange={(e) => {
                    setFormData({ ...formData, therapy_name: e.target.value });
                    if (formErrors.therapy_name) setFormErrors({ ...formErrors, therapy_name: '' });
                  }}
                  sx={{ borderRadius: '4px' }}
                />
                {formErrors.therapy_name && (
                  <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.therapy_name}</FormHelperText>
                )}
              </FormControl>

              <FormControl>
                <Textarea
                  size="sm"
                  minRows={2}
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  sx={{ borderRadius: '4px' }}
                />
              </FormControl>

              <FormControl>
                <Checkbox
                  size="sm"
                  label="Status"
                  checked={formData.is_active === 1}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked ? 1 : 0 })}
                  sx={{ color: isDark ? 'text.primary' : '#334155', fontSize: '13px' }}
                />
              </FormControl>

              {/* Save Button */}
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

          {/* Right Data Table Panel using MasterTableCommon */}
          <Grid xs={12} md={8} lg={8.5}>
            <MasterTableCommon
              columns={columns}
              data={therapyList}
              loading={loading}
              onEdit={handleEditClick}
              emptyMessage="No therapy master records available."
            />
          </Grid>

        </Grid>
      </Box>
    </Sheet>
  );
}
