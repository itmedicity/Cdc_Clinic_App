import React, { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Textarea,
  Checkbox, FormControl, FormHelperText, Grid, Select, Option
} from '@mui/joy';
import { Save, HelpOutline, FilterAlt } from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useQuestionModules, useQuestionSubmodules, useQuestionMasters } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';

export default function QuestionMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedModuleFilter, setSelectedModuleFilter] = useState('');
  const [selectedSubmoduleFilter, setSelectedSubmoduleFilter] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    quest_slno: null,
    quest_mod_slno: '',
    quest_submodslno: '',
    quest_desc: '',
    quest_status: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    quest_mod_slno: '',
    quest_submodslno: '',
    quest_desc: ''
  });

  // Fetch Question Modules, Submodules, & Questions using custom hooks
  const { data: moduleList = [] } = useQuestionModules();
  const { data: formSubmoduleList = [] } = useQuestionSubmodules(formData.quest_mod_slno || null);
  const { data: filterSubmoduleList = [] } = useQuestionSubmodules(selectedModuleFilter || null);
  const { data: questionList = [], isLoading: loading } = useQuestionMasters(selectedSubmoduleFilter || null);

  // Filtered questions based on module/submodule selection
  const displayQuestions = useMemo(() => {
    let list = questionList;
    if (selectedModuleFilter) {
      list = list.filter(q => String(q.quest_mod_slno) === String(selectedModuleFilter));
    }
    if (selectedSubmoduleFilter) {
      list = list.filter(q => String(q.quest_submodslno) === String(selectedSubmoduleFilter));
    }
    return list;
  }, [questionList, selectedModuleFilter, selectedSubmoduleFilter]);

  // Column definitions for Master Table
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 50 },
    { header: 'Module Name', key: 'quest_mod_name', fontWeight: 600, width: 130 },
    { header: 'Submodule Name', key: 'quest_submod_name', fontWeight: 600, width: 140 },
    { header: 'Question Description', key: 'quest_desc', render: (row) => row.quest_desc || '—' },
    { header: 'Status', align: 'center', width: 75, render: (row) => row.quest_status === 1 ? 'Active' : 'Inactive' }
  ];

  const resetForm = () => {
    setEditMode(false);
    setFormData({
      quest_slno: null,
      quest_mod_slno: selectedModuleFilter || '',
      quest_submodslno: selectedSubmoduleFilter || '',
      quest_desc: '',
      quest_status: 1
    });
    setFormErrors({ quest_mod_slno: '', quest_submodslno: '', quest_desc: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setFormData({
      quest_slno: item.quest_slno,
      quest_mod_slno: item.quest_mod_slno || '',
      quest_submodslno: item.quest_submodslno || '',
      quest_desc: item.quest_desc || '',
      quest_status: item.quest_status !== undefined ? item.quest_status : 1
    });
    setFormErrors({ quest_mod_slno: '', quest_submodslno: '', quest_desc: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { quest_mod_slno: '', quest_submodslno: '', quest_desc: '' };

    if (!formData.quest_mod_slno) {
      errors.quest_mod_slno = 'Question Module is required';
      isValid = false;
    }

    if (!formData.quest_submodslno) {
      errors.quest_submodslno = 'Question Submodule selection is required';
      isValid = false;
    }

    if (!formData.quest_desc.trim()) {
      errors.quest_desc = 'Question Description is required';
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
        const response = await axioslogin.patch('/therapyquestion', {
          quest_slno: formData.quest_slno,
          quest_submodslno: Number(formData.quest_submodslno),
          quest_desc: formData.quest_desc.trim(),
          quest_status: formData.quest_status ? 1 : 0,
          edited_by: EmpauthId()
        });

        if (response.data && response.data.success === 1) {
          succesNofity('Question updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['questionMasters'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update question');
        }
      } else {
        const response = await axioslogin.post('/therapyquestion', {
          quest_submodslno: Number(formData.quest_submodslno),
          quest_desc: formData.quest_desc.trim(),
          quest_status: formData.quest_status ? 1 : 0,
          created_by: EmpauthId()
        });

        if (response.data && response.data.success === 1) {
          succesNofity('Question created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['questionMasters'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create question');
        }
      }
    } catch (err) {
      console.error("Error saving Question Master:", err);
      errorNofity("An error occurred while saving Question.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header Bar & Filters */}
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
          <HelpOutline color="primary" />
          <Typography level="title-md" sx={{ fontWeight: 800 }}>
            Therapy Question Master
          </Typography>
        </Box>

        {/* Filter questions by Module and Submodule */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <FilterAlt color="action" fontSize="small" />

          {/* Module Filter */}
          <Select
            size="sm"
            value={selectedModuleFilter}
            onChange={(e, val) => {
              setSelectedModuleFilter(val || '');
              setSelectedSubmoduleFilter('');
            }}
            placeholder="Filter Module..."
            sx={{ minWidth: 160 }}
          >
            <Option value="">All Modules</Option>
            {moduleList.map(mod => (
              <Option key={mod.quest_mod_slno} value={mod.quest_mod_slno}>
                {mod.quest_mod_name}
              </Option>
            ))}
          </Select>

          {/* Submodule Filter */}
          <Select
            size="sm"
            value={selectedSubmoduleFilter}
            onChange={(e, val) => setSelectedSubmoduleFilter(val || '')}
            placeholder="Filter Submodule..."
            sx={{ minWidth: 180 }}
          >
            <Option value="">All Submodules</Option>
            {filterSubmoduleList.map(sub => (
              <Option key={sub.quest_submodslno} value={sub.quest_submodslno}>
                {sub.quest_submod_name}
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
              {editMode ? 'Edit Question' : 'Create Question'}
            </Typography>

            {/* Select Question Module */}
            <FormControl error={Boolean(formErrors.quest_mod_slno)}>
              <Typography level="body-xs" sx={{ fontWeight: 650, mb: 0.5 }}>
                Question Module <span style={{ color: 'red' }}>*</span>
              </Typography>
              <Select
                size="sm"
                value={formData.quest_mod_slno}
                onChange={(e, val) => {
                  setFormData(prev => ({ ...prev, quest_mod_slno: val, quest_submodslno: '' }));
                }}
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

            {/* Select Question Submodule */}
            <FormControl error={Boolean(formErrors.quest_submodslno)}>
              <Typography level="body-xs" sx={{ fontWeight: 650, mb: 0.5 }}>
                Question Submodule <span style={{ color: 'red' }}>*</span>
              </Typography>
              <Select
                size="sm"
                value={formData.quest_submodslno}
                onChange={(e, val) => setFormData(prev => ({ ...prev, quest_submodslno: val }))}
                placeholder={formData.quest_mod_slno ? "Select Submodule..." : "First select Module"}
                disabled={!formData.quest_mod_slno}
              >
                {formSubmoduleList.map(sub => (
                  <Option key={sub.quest_submodslno} value={sub.quest_submodslno}>
                    {sub.quest_submod_name}
                  </Option>
                ))}
              </Select>
              {formErrors.quest_submodslno && (
                <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.quest_submodslno}</FormHelperText>
              )}
            </FormControl>

            {/* Question Description */}
            <FormControl error={Boolean(formErrors.quest_desc)}>
              <Typography level="body-xs" sx={{ fontWeight: 650, mb: 0.5 }}>
                Question Description <span style={{ color: 'red' }}>*</span>
              </Typography>
              <Textarea
                minRows={3}
                size="sm"
                placeholder="Enter item description or assessment question..."
                value={formData.quest_desc}
                onChange={(e) => setFormData(prev => ({ ...prev, quest_desc: e.target.value }))}
              />
              {formErrors.quest_desc && (
                <FormHelperText sx={{ fontSize: '11px' }}>{formErrors.quest_desc}</FormHelperText>
              )}
            </FormControl>

            <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1 }}>
              <Checkbox
                size="sm"
                checked={formData.quest_status === 1}
                onChange={(e) => setFormData(prev => ({ ...prev, quest_status: e.target.checked ? 1 : 0 }))}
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
                {editMode ? 'Update Question' : 'Save Question'}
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
            data={displayQuestions}
            loading={loading}
            onEdit={handleEditClick}
            emptyMessage="No assessment questions found for the selected module / submodule."
          />
        </Grid>
      </Grid>
    </Box>
  );
}
