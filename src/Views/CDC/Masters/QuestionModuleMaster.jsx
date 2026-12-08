import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Input, Checkbox,
  FormControl, FormHelperText, Grid
} from '@mui/joy';
import { Save, DragIndicator } from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useQuestionModules } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';

export default function QuestionModuleMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    quest_mod_slno: null,
    quest_mod_name: '',
    quest_mod_status: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    quest_mod_name: ''
  });

  // Fetch Question Modules using custom hook
  const { data: moduleList = [], isLoading: loading } = useQuestionModules();

  // Column definitions for Master Table
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 60 },
    { header: 'Module Name', key: 'quest_mod_name', fontWeight: 600 },
    { header: 'Status', align: 'center', width: 80, render: (row) => row.quest_mod_status === 1 ? 'Active' : 'Inactive' }
  ];

  const resetForm = () => {
    setEditMode(false);
    setFormData({
      quest_mod_slno: null,
      quest_mod_name: '',
      quest_mod_status: 1
    });
    setFormErrors({ quest_mod_name: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setFormData({
      quest_mod_slno: item.quest_mod_slno,
      quest_mod_name: item.quest_mod_name || '',
      quest_mod_status: item.quest_mod_status !== undefined ? item.quest_mod_status : 1
    });
    setFormErrors({ quest_mod_name: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { quest_mod_name: '' };

    if (!formData.quest_mod_name.trim()) {
      errors.quest_mod_name = 'Module Name is required';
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
        const response = await axioslogin.patch('/therapyquestionmodule', {
          quest_mod_slno: formData.quest_mod_slno,
          quest_mod_name: formData.quest_mod_name.trim(),
          quest_mod_status: formData.quest_mod_status ? 1 : 0,
          edited_by: EmpauthId()
        });

        if (response.data && response.data.success === 1) {
          succesNofity('Question Module updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['questionModules'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update question module');
        }
      } else {
        const response = await axioslogin.post('/therapyquestionmodule', {
          quest_mod_name: formData.quest_mod_name.trim(),
          quest_mod_status: formData.quest_mod_status ? 1 : 0,
          created_by: EmpauthId()
        });

        if (response.data && response.data.success === 1) {
          succesNofity('Question Module created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['questionModules'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create question module');
        }
      }
    } catch (err) {
      console.error("Error saving Question Module:", err);
      errorNofity("An error occurred while saving Question Module.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header Bar */}
      <Sheet
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: '4px',
          bgcolor: isDark ? 'background.surface' : '#FFFFFF',
          borderColor: isDark ? 'neutral.outlinedBorder' : '#CBD5E1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DragIndicator color="primary" />
          <Typography level="title-md" sx={{ fontWeight: 800 }}>
            Therapy Question Module Master
          </Typography>
        </Box>
      </Sheet>

      {/* Main Grid Layout: Form Left, Table Right */}
      <Grid container spacing={2}>
        {/* Left Side: Creation / Edit Form */}
        <Grid xs={12} md={5}>
          <Sheet
            variant="outlined"
            component="form"
            onSubmit={handleSubmit}
            sx={{
              p: 2.5,
              borderRadius: '4px',
              bgcolor: isDark ? 'background.surface' : '#FFFFFF',
              borderColor: isDark ? 'neutral.outlinedBorder' : '#CBD5E1',
              display: 'flex',
              flexDirection: 'column',
              gap: 2
            }}
          >
            <Typography level="title-sm" sx={{ fontWeight: 700 }}>
              {editMode ? 'Edit Question Module' : 'Create Question Module'}
            </Typography>

            <FormControl error={Boolean(formErrors.quest_mod_name)}>
              <Typography level="body-xs" sx={{ fontWeight: 650, mb: 0.5 }}>
                Module Name <span style={{ color: 'red' }}>*</span>
              </Typography>
              <Input
                size="sm"
                placeholder="e.g., M-CHAT-R, VSMS, LEST, TABC, TDSC"
                value={formData.quest_mod_name}
                onChange={(e) => setFormData(prev => ({ ...prev, quest_mod_name: e.target.value }))}
              />
              {formErrors.quest_mod_name && (
                <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.quest_mod_name}</FormHelperText>
              )}
            </FormControl>

            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1 }}>
              <Checkbox
                size="sm"
                checked={formData.quest_mod_status === 1}
                onChange={(e) => setFormData(prev => ({ ...prev, quest_mod_status: e.target.checked ? 1 : 0 }))}
                label="Is Active Status"
              />
            </FormControl>

            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Button
                type="submit"
                size="sm"
                color="primary"
                startDecorator={<Save />}
                loading={isSubmitting}
                disabled={isSubmitting}
                sx={{ fontWeight: 700 }}
              >
                {editMode ? 'Update Module' : 'Save Module'}
              </Button>
              {editMode && (
                <Button
                  size="sm"
                  variant="outlined"
                  color="neutral"
                  onClick={resetForm}
                >
                  Cancel Edit
                </Button>
              )}
            </Box>
          </Sheet>
        </Grid>

        {/* Right Side: Data Table */}
        <Grid xs={12} md={7}>
          <MasterTableCommon
            columns={columns}
            data={moduleList}
            loading={loading}
            onEdit={handleEditClick}
            emptyMessage="No question modules configured yet."
          />
        </Grid>
      </Grid>
    </Box>
  );
}
