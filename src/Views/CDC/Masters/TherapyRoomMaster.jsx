import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Input, Checkbox,
  FormControl, FormHelperText, Grid
} from '@mui/joy';
import {
  Save, DragIndicator
} from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useTherapyRooms } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';

export default function TherapyRoomMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    room_id: null,
    room_number: '',
    room_name: '',
    room_status: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    room_number: '',
    room_name: ''
  });

  // Fetch Therapy Rooms using commonApi custom hook
  const { data: roomList = [], isLoading: loading } = useTherapyRooms();

  // Column definitions for MasterTableCommon
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 60 },
    { header: 'Room No', key: 'room_number', fontWeight: 600, width: 100 },
    { header: 'Room Name', key: 'room_name' },
    { header: 'Status', align: 'center', width: 80, render: (row) => row.room_status === 1 ? 'Yes' : 'No' }
  ];

  const resetForm = () => {
    setEditMode(false);
    setFormData({
      room_id: null,
      room_number: '',
      room_name: '',
      room_status: 1
    });
    setFormErrors({ room_number: '', room_name: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setFormData({
      room_id: item.room_id,
      room_number: item.room_number || '',
      room_name: item.room_name || '',
      room_status: item.room_status !== undefined ? Number(item.room_status) : 1
    });
    setFormErrors({ room_number: '', room_name: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { room_number: '', room_name: '' };

    if (!formData.room_number || isNaN(formData.room_number) || Number(formData.room_number) <= 0) {
      errors.room_number = 'Room Number is required';
      isValid = false;
    }
    if (!formData.room_name.trim()) {
      errors.room_name = 'Room Name is required';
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
        room_number: Number(formData.room_number),
        room_name: formData.room_name.trim(),
        room_status: formData.room_status ? 1 : 0,
        created_by: EmpauthId(),
        edited_by: EmpauthId()
      };

      if (editMode) {
        payload.room_id = Number(formData.room_id);
        const response = await axioslogin.patch('/therapyroom', payload);
        if (response.data && response.data.success === 1) {
          succesNofity('Therapy room updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyRooms'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update therapy room');
        }
      } else {
        const response = await axioslogin.post('/therapyroom', payload);
        if (response.data && response.data.success === 1) {
          succesNofity('Therapy room created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapyRooms'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create therapy room');
        }
      }
    } catch (err) {
      console.error('Error saving therapy room:', err);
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
            Therapy Room Master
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
                gap: 1.8
              }}
            >
              <FormControl error={Boolean(formErrors.room_number)} required>
                <Input
                  type="number"
                  size="sm"
                  placeholder="Room Number"
                  value={formData.room_number}
                  onChange={(e) => {
                    setFormData({ ...formData, room_number: e.target.value });
                    if (formErrors.room_number) setFormErrors({ ...formErrors, room_number: '' });
                  }}
                  sx={{ borderRadius: '4px' }}
                />
                {formErrors.room_number && (
                  <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.room_number}</FormHelperText>
                )}
              </FormControl>

              <FormControl error={Boolean(formErrors.room_name)} required>
                <Input
                  size="sm"
                  placeholder="Room Name"
                  value={formData.room_name}
                  onChange={(e) => {
                    setFormData({ ...formData, room_name: e.target.value });
                    if (formErrors.room_name) setFormErrors({ ...formErrors, room_name: '' });
                  }}
                  sx={{ borderRadius: '4px' }}
                />
                {formErrors.room_name && (
                  <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.room_name}</FormHelperText>
                )}
              </FormControl>

              <FormControl>
                <Checkbox
                  size="sm"
                  label="Status"
                  checked={formData.room_status === 1}
                  onChange={(e) => setFormData({ ...formData, room_status: e.target.checked ? 1 : 0 })}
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
              data={roomList}
              loading={loading}
              onEdit={handleEditClick}
              emptyMessage="No room master records available."
            />
          </Grid>

        </Grid>
      </Box>
    </Sheet>
  );
}
