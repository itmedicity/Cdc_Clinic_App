import React, { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Input, Checkbox,
  FormControl, FormHelperText, Grid, Select, Option
} from '@mui/joy';
import { Save, AccountTree, FilterAlt } from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useQuestionModules, useQuestionSubmodules } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';

export default function QuestionSubmoduleMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedModuleFilter, setSelectedModuleFilter] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    quest_submodslno: null,
    quest_mod_slno: '',
    quest_submod_name: '',
    quest_submod_status: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    quest_mod_slno: '',
    quest_submod_name: ''
  });

  // Fetch Question Modules & Submodules using custom hooks
  const { data: moduleList = [] } = useQuestionModules();
  const { data: submoduleList = [], isLoading: loading } = useQuestionSubmodules(selectedModuleFilter || null);

  // Filtered submodule data if client-side filtering needed
  const displaySubmodules = useMemo(() => {
    if (!selectedModuleFilter) return submoduleList;
    return submoduleList.filter(s => String(s.quest_mod_slno) === String(selectedModuleFilter));
  }, [submoduleList, selectedModuleFilter]);

  // Column definitions for Master Table
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 60 },
    { header: 'Module Name', key: 'quest_mod_name', fontWeight: 600, width: 140 },
    { header: 'Submodule Name', key: 'quest_submod_name', fontWeight: 600 },
    { header: 'Status', align: 'center', width: 80, render: (row) => row.quest_submod_status === 1 ? 'Active' : 'Inactive' }
  ];

  const resetForm = () => {
    setEditMode(false);
    setFormData({
      quest_submodslno: null,
      quest_mod_slno: selectedModuleFilter || '',
      quest_submod_name: '',
      quest_submod_status: 1
    });
    setFormErrors({ quest_mod_slno: '', quest_submod_name: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setFormData({
      quest_submodslno: item.quest_submodslno,
      quest_mod_slno: item.quest_mod_slno || '',
      quest_submod_name: item.quest_submod_name || '',
      quest_submod_status: item.quest_submod_status !== undefined ? item.quest_submod_status : 1
    });
    setFormErrors({ quest_mod_slno: '', quest_submod_name: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { quest_mod_slno: '', quest_submod_name: '' };

    if (!formData.quest_mod_slno) {
      errors.quest_mod_slno = 'Question Module selection is required';
      isValid = false;
    }

    if (!formData.quest_submod_name.trim()) {
      errors.quest_submod_name = 'Submodule Name is required';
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
        const response = await axioslogin.patch('/therapyquestionsubmodule', {
          quest_submodslno: formData.quest_submodslno,
          quest_mod_slno: Number(formData.quest_mod_slno),
          quest_submod_name: formData.quest_submod_name.trim(),
          quest_submod_status: formData.quest_submod_status ? 1 : 0,
          edited_by: EmpauthId()
        });

        if (response.data && response.data.success === 1) {
          succesNofity('Question Submodule updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['questionSubmodules'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update question submodule');
        }
      } else {
        const response = await axioslogin.post('/therapyquestionsubmodule', {
          quest_mod_slno: Number(formData.quest_mod_slno),
          quest_submod_name: formData.quest_submod_name.trim(),
          quest_submod_status: formData.quest_submod_status ? 1 : 0,
          created_by: EmpauthId()
        });

        if (response.data && response.data.success === 1) {
          succesNofity('Question Submodule created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['questionSubmodules'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create question submodule');
        }
      }
    } catch (err) {
      console.error("Error saving Question Submodule:", err);
      errorNofity("An error occurred while saving Question Submodule.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header Bar & Module Filter */}
      <Sheet
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: '4px',
          bgcolor: isDark ? 'background.surface' : '#FFFFFF',
          borderColor: isDark ? 'neutral.outlinedBorder' : '#CBD5E1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccountTree color="primary" />
          <Typography level="title-md" sx={{ fontWeight: 800 }}>
            Therapy Question Submodule Master
          </Typography>
        </Box>

        {/* Filter submodules by module */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterAlt color="action" fontSize="small" />
          <Typography level="body-xs" sx={{ fontWeight: 600 }}>Filter by Module:</Typography>
          <Select
            size="sm"
            value={selectedModuleFilter}
            onChange={(e, val) => setSelectedModuleFilter(val || '')}
            placeholder="All Modules"
            sx={{ minWidth: 200 }}
          >
            <Option value="">All Modules</Option>
            {moduleList.map(mod => (
              <Option key={mod.quest_mod_slno} value={mod.quest_mod_slno}>
                {mod.quest_mod_name}
              </Option>
            ))}
          </Select>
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
              {editMode ? 'Edit Question Submodule' : 'Create Question Submodule'}
            </Typography>

            {/* Select Question Module */}
            <FormControl error={Boolean(formErrors.quest_mod_slno)}>
              <Typography level="body-xs" sx={{ fontWeight: 650, mb: 0.5 }}>
                Question Module <span style={{ color: 'red' }}>*</span>
              </Typography>
              <Select
                size="sm"
                value={formData.quest_mod_slno}
                onChange={(e, val) => setFormData(prev => ({ ...prev, quest_mod_slno: val }))}
                placeholder="Select Question Module..."
              >
                {moduleList.map(mod => (
                  <Option key={mod.quest_mod_slno} value={mod.quest_mod_slno}>
                    {mod.quest_mod_name}
                  </Option>
                ))}
              </Select>
              {formErrors.quest_mod_slno && (
                <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.quest_mod_slno}</FormHelperText>
              )}
            </FormControl>

            {/* Submodule Name */}
            <FormControl error={Boolean(formErrors.quest_submod_name)}>
              <Typography level="body-xs" sx={{ fontWeight: 650, mb: 0.5 }}>
                Submodule Name <span style={{ color: 'red' }}>*</span>
              </Typography>
              <Input
                size="sm"
                placeholder="e.g., Section A - Language Domain, Critical Items"
                value={formData.quest_submod_name}
                onChange={(e) => setFormData(prev => ({ ...prev, quest_submod_name: e.target.value }))}
              />
              {formErrors.quest_submod_name && (
                <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.quest_submod_name}</FormHelperText>
              )}
            </FormControl>

            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1 }}>
              <Checkbox
                size="sm"
                checked={formData.quest_submod_status === 1}
                onChange={(e) => setFormData(prev => ({ ...prev, quest_submod_status: e.target.checked ? 1 : 0 }))}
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
                {editMode ? 'Update Submodule' : 'Save Submodule'}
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
            data={displaySubmodules}
            loading={loading}
            onEdit={handleEditClick}
            emptyMessage="No question submodules configured yet."
          />
        </Grid>
      </Grid>
    </Box>
  );
}
