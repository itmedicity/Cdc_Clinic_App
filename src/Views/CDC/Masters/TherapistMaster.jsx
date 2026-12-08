import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Button, Input, Checkbox,
  FormControl, IconButton
} from '@mui/joy';
import {
  Save, DragIndicator, Search
} from '@mui/icons-material';
import { axioslogin } from '../../../Axios/axios';
import { useTherapists, fetchEmployeeByNo } from '../../../commonApi/commonApi';
import { succesNofity, errorNofity, warningNofity, EmpauthId } from '../../Constant/Constant';
import MasterTableCommon from './MasterTableCommon';

export default function TherapistMaster() {
  const queryClient = useQueryClient();
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  const [searchingEmp, setSearchingEmp] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Top Search Input for Employee Number
  const [searchEmNo, setSearchEmNo] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    therapist_master_id: null,
    em_id: '',
    em_no: '',
    therapist_name: '',
    therapist_desig: '',
    dept_name: '',
    sec_name: '',
    em_dept_id: '',
    em_dept_sec: '',
    description: '',
    is_active: 1
  });

  // Form Error state
  const [formErrors, setFormErrors] = useState({
    em_no: '',
    therapist_name: ''
  });

  // Fetch Therapist Master List using commonApi hook
  const { data: therapistList = [], isLoading: loading } = useTherapists();

  // Column definitions for MasterTableCommon
  const columns = [
    { header: 'Sl No', render: (_, index) => index + 1, width: 60 },
    { header: 'Emp No', key: 'em_no', render: (row) => row.em_no || '—', width: 100 },
    { header: 'Therapist Name', key: 'therapist_name', fontWeight: 600 },
    { header: 'Designation', render: (row) => row.therapist_desig || row.desg_name || '—' },
    { header: 'Department', render: (row) => row.dept_name || '—' },
    { header: 'Section', render: (row) => row.sec_name || '—' },
    { header: 'Status', align: 'center', width: 80, render: (row) => row.is_active === 1 ? 'Yes' : 'No' }
  ];

  // Fetch Employee details by Employee Number (em_no)
  const handleFetchEmployee = async (emNoToFetch) => {
    const targetNo = emNoToFetch || searchEmNo;
    if (!targetNo || !String(targetNo).trim()) {
      warningNofity('Please enter Employee Number');
      return;
    }

    setSearchingEmp(true);
    try {
      const emp = await fetchEmployeeByNo(targetNo);
      if (emp) {
        setFormData((prev) => ({
          ...prev,
          em_id: emp.em_id,
          em_no: emp.em_no,
          therapist_name: emp.em_name || '',
          therapist_desig: emp.desg_name || '',
          dept_name: emp.dept_name || '',
          sec_name: emp.sec_name || '',
          em_dept_id: emp.em_department,
          em_dept_sec: emp.em_dept_section
        }));
        setFormErrors({ em_no: '', therapist_name: '' });
      } else {
        errorNofity('Employee Details Not Found');
      }
    } catch (err) {
      console.error('Error fetching employee details:', err);
      errorNofity('Error fetching employee details');
    } finally {
      setSearchingEmp(false);
    }
  };

  const resetForm = () => {
    setEditMode(false);
    setSearchEmNo('');
    setFormData({
      therapist_master_id: null,
      em_id: '',
      em_no: '',
      therapist_name: '',
      therapist_desig: '',
      dept_name: '',
      sec_name: '',
      em_dept_id: '',
      em_dept_sec: '',
      description: '',
      is_active: 1
    });
    setFormErrors({ em_no: '', therapist_name: '' });
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setSearchEmNo(item.em_no || '');
    setFormData({
      therapist_master_id: item.therapist_master_id,
      em_id: item.em_id || '',
      em_no: item.em_no || '',
      therapist_name: item.therapist_name || item.em_name || '',
      therapist_desig: item.therapist_desig || item.desg_name || '',
      dept_name: item.dept_name || '',
      sec_name: item.sec_name || '',
      em_dept_id: item.em_dept_id || '',
      em_dept_sec: item.em_dept_sec || '',
      description: item.description || '',
      is_active: item.is_active !== undefined ? item.is_active : 1
    });
    setFormErrors({ em_no: '', therapist_name: '' });
  };

  const validateForm = () => {
    let isValid = true;
    const errors = { em_no: '', therapist_name: '' };

    if (!formData.em_no) {
      errors.em_no = 'Enter Employee No';
      isValid = false;
    }
    if (!formData.therapist_name.trim()) {
      errors.therapist_name = 'Therapist Name required';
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
        em_dept_id: Number(formData.em_dept_id),
        em_dept_sec: Number(formData.em_dept_sec),
        therapist_desig: formData.therapist_desig,
        em_id: Number(formData.em_id),
        therapist_name: formData.therapist_name.trim(),
        description: formData.description ? formData.description.trim() : '',
        is_active: formData.is_active ? 1 : 0,
        created_by: EmpauthId(),
        edited_by: EmpauthId()
      };

      if (editMode) {
        payload.therapist_master_id = Number(formData.therapist_master_id);
        const response = await axioslogin.patch('/therapistmaster', payload);
        if (response.data && response.data.success === 1) {
          succesNofity('Therapist updated successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapists'] });
        } else {
          errorNofity(response.data?.message || 'Failed to update therapist');
        }
      } else {
        const response = await axioslogin.post('/therapistmaster', payload);
        if (response.data && response.data.success === 1) {
          succesNofity('Therapist created successfully!');
          resetForm();
          queryClient.invalidateQueries({ queryKey: ['therapists'] });
        } else {
          errorNofity(response.data?.message || 'Failed to create therapist');
        }
      }
    } catch (err) {
      console.error('Error saving therapist:', err);
      errorNofity('An error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const readonlyBg = isDark ? 'background.level2' : '#F1F5F9';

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
            Therapist Master
          </Typography>
        </Box>
      </Box>

      {/* Main Body */}
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>

        {/* Top Employee Search Row with Integrated Search Decorator */}
        <Box sx={{ maxWidth: 360 }}>
          <Input
            size="sm"
            placeholder="Enter Employee Number"
            value={searchEmNo}
            onChange={(e) => setSearchEmNo(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleFetchEmployee();
            }}
            endDecorator={
              <IconButton
                size="sm"
                variant="solid"
                color="primary"
                onClick={() => handleFetchEmployee()}
                loading={searchingEmp}
                sx={{ borderRadius: '2px', px: 1.5, minHeight: 28 }}
              >
                <Search fontSize="small" />
              </IconButton>
            }
            sx={{
              borderRadius: '4px',
              bgcolor: isDark ? 'background.level1' : '#FFFFFF',
              borderColor: '#0284C7',
              pr: 0.5,
              '&:focus-within': {
                borderColor: '#0284C7'
              }
            }}
          />
        </Box>

        {/* Horizontal Form Row */}
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: 'wrap',
            p: 1.5,
            bgcolor: isDark ? 'background.level1' : '#F8FAFC',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
            borderRadius: '4px'
          }}
        >
          {/* 1. Employee Number */}
          <FormControl error={Boolean(formErrors.em_no)} sx={{ minWidth: 120 }}>
            <Input
              size="sm"
              placeholder="Emp No"
              value={formData.em_no}
              readOnly
              sx={{ borderRadius: '4px', bgcolor: readonlyBg }}
            />
          </FormControl>

          {/* 2. Employee Name */}
          <FormControl error={Boolean(formErrors.therapist_name)} sx={{ minWidth: 200, flex: 1 }}>
            <Input
              size="sm"
              placeholder="Employee / Therapist Name"
              value={formData.therapist_name}
              readOnly
              sx={{ borderRadius: '4px', bgcolor: readonlyBg }}
            />
          </FormControl>

          {/* 3. Designation */}
          <FormControl sx={{ minWidth: 220, flex: 1 }}>
            <Input
              size="sm"
              placeholder="Designation"
              value={formData.therapist_desig}
              readOnly
              sx={{ borderRadius: '4px', bgcolor: readonlyBg }}
            />
          </FormControl>

          {/* 4. Department */}
          <FormControl sx={{ minWidth: 220, flex: 1 }}>
            <Input
              size="sm"
              placeholder="Department"
              value={formData.dept_name}
              readOnly
              sx={{ borderRadius: '4px', bgcolor: readonlyBg }}
            />
          </FormControl>

          {/* 5. Department Section */}
          <FormControl sx={{ minWidth: 220, flex: 1 }}>
            <Input
              size="sm"
              placeholder="Department Section"
              value={formData.sec_name}
              readOnly
              sx={{ borderRadius: '4px', bgcolor: readonlyBg }}
            />
          </FormControl>

          {/* Status Checkbox */}
          <FormControl>
            <Checkbox
              size="sm"
              label="Active"
              checked={formData.is_active === 1}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked ? 1 : 0 })}
              sx={{ fontSize: '12px', color: isDark ? 'text.primary' : 'inherit' }}
            />
          </FormControl>

          {/* Save Button */}
          <Button
            type="submit"
            variant="solid"
            color="primary"
            size="sm"
            startDecorator={<Save />}
            loading={isSubmitting}
            disabled={isSubmitting}
            sx={{ borderRadius: '4px', fontWeight: 600, px: 2.5, height: 34 }}
          >
            {editMode ? 'Update' : 'Save'}
          </Button>

          {editMode && (
            <Button size="sm" variant="plain" color="neutral" onClick={resetForm}>
              Cancel
            </Button>
          )}
        </Box>

        {/* Data Table using MasterTableCommon */}
        <MasterTableCommon
          columns={columns}
          data={therapistList}
          loading={loading}
          onEdit={handleEditClick}
          emptyMessage="No therapist master records available."
          maxHeight={480}
        />
      </Box>
    </Sheet>
  );
}
