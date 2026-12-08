import React from 'react';
import {
  Card, Typography, Box, Grid, FormControl, FormLabel, Input, Button, Select, Option
} from '@mui/joy';
import { Person, Search, RotateLeft, Male, Female, ArrowForward } from '@mui/icons-material';

import SelectPatientRecord from '../../components/SelectPatientRecord';
import { isPatientUnder2Years } from '../../utils/patientUtils';

export default function ChildDemographicsStep({
  form,
  handleInputChange,
  patients = [],
  selectedPatientId = '',
  setSelectedPatientId,
  handleSelectPatientFromSearch,
  setCurrentStep,
  setForm
}) {
  const isUnder2 = isPatientUnder2Years({
    ageYears: form.ageYears,
    ageMonths: form.ageMonths,
    dob: form.dob
  });

  return (
    <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
      <Typography level="title-md" startDecorator={<Person color="primary" />} sx={{ fontWeight: 800, mb: 2 }}>
        1. Child Demographics & Intake Information
      </Typography>

      {/* Common Select Patient Record Component (therapy_patient Table) */}
      <Box sx={{ mb: 3 }}>
        <SelectPatientRecord
          selectedPatientId={selectedPatientId}
          onSelectPatient={(pt) => {
            const ptId = pt.patient_id || pt.id || pt.pt_no;
            if (setSelectedPatientId) setSelectedPatientId(ptId);
            if (handleSelectPatientFromSearch) handleSelectPatientFromSearch(ptId, pt);
          }}
          onClear={() => {
            if (setSelectedPatientId) setSelectedPatientId('');
            if (setForm) {
              setForm(prev => ({
                ...prev,
                patientSlNo: '',
                pat_details_slno: '',
                name: '',
                mrdNo: '',
                dob: '',
                gender: '',
                ageYears: '',
                ageMonths: '',
                referredBy: '',
                informant: '',
                edd: ''
              }));
            }
          }}
        />
      </Box>

      <Grid container spacing={2.5}>
        <Grid xs={12} sm={6} md={4}>
          <FormControl required>
            <FormLabel>Child's Name</FormLabel>
            <Input
              placeholder="Enter child's full name"
              value={form.name}
              onChange={e => handleInputChange('name', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl required>
            <FormLabel>MRD Number</FormLabel>
            <Input
              placeholder="Enter MRD number (e.g. P-00081198)"
              value={form.mrdNo}
              onChange={e => handleInputChange('mrdNo', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel sx={{ fontWeight: 600 }}>Date of Birth (DOB)</FormLabel>
            <Input
              type="date"
              value={form.dob || ''}
              readOnly
              slotProps={{ input: { readOnly: true } }}
              sx={{
                borderRadius: 'md',
                bgcolor: 'background.level1',
                cursor: 'default',
                '& input': { cursor: 'default' }
              }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel sx={{ fontWeight: 600 }}>
              Expected Date of Delivery (EDD) {isUnder2 ? (
                <span style={{ fontSize: '0.8rem', color: '#0F766E', fontWeight: 600 }}>(&lt; 2 yrs)</span>
              ) : (
                <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 400 }}>(Optional)</span>
              )}
            </FormLabel>
            <Input
              type="date"
              value={form.edd || ''}
              readOnly
              slotProps={{ input: { readOnly: true } }}
              sx={{
                borderRadius: 'md',
                bgcolor: 'background.level1',
                cursor: 'default',
                '& input': { cursor: 'default' }
              }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel>Age (Years & Months)</FormLabel>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Input
                type="number"
                placeholder="Years"
                value={form.ageYears}
                onChange={e => handleInputChange('ageYears', e.target.value)}
                endDecorator="yrs"
                sx={{ flex: 1, borderRadius: 'md' }}
              />
              <Input
                type="number"
                placeholder="Months"
                value={form.ageMonths}
                onChange={e => handleInputChange('ageMonths', e.target.value)}
                endDecorator="mos"
                sx={{ flex: 1, borderRadius: 'md' }}
              />
            </Box>
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl required>
            <FormLabel>Gender</FormLabel>
            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
              {[
                { name: 'Male', code: 'M' },
                { name: 'Female', code: 'F' }
              ].map(g => {
                const isSelected =
                  form.gender === g.name ||
                  form.gender === g.code ||
                  (form.gender && String(form.gender).toUpperCase() === g.code) ||
                  (form.gender && String(form.gender).toLowerCase() === g.name.toLowerCase());
                return (
                  <Button
                    key={g.name}
                    size="sm"
                    variant={isSelected ? 'solid' : 'outlined'}
                    color={isSelected ? 'primary' : 'neutral'}
                    onClick={() => handleInputChange('gender', g.code)}
                    sx={{ flex: 1, borderRadius: 'md' }}
                    startDecorator={g.code === 'M' ? <Male /> : <Female />}
                  >
                    {g.name} ({g.code})
                  </Button>
                );
              })}
            </Box>
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel>Referred By</FormLabel>
            <Input
              placeholder="Physician or Self"
              value={form.referredBy}
              onChange={e => handleInputChange('referredBy', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel>Informant</FormLabel>
            <Input
              placeholder="Enter informant (e.g. Mother, Father)"
              value={form.informant}
              onChange={e => handleInputChange('informant', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel>Assessment Date</FormLabel>
            <Input
              type="date"
              placeholder="Select assessment date"
              value={form.date}
              onChange={e => handleInputChange('date', e.target.value)}
              sx={{ borderRadius: 'md' }}
            />
          </FormControl>
        </Grid>

        <Grid xs={12} sm={6} md={4}>
          <FormControl>
            <FormLabel>Time of Assessment</FormLabel>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Input
                placeholder="HH:MM"
                value={form.time}
                onChange={e => handleInputChange('time', e.target.value)}
                sx={{ flex: 2, borderRadius: 'md' }}
              />
              <Select
                value={form.timePeriod}
                onChange={(e, val) => handleInputChange('timePeriod', val)}
                sx={{ flex: 1, borderRadius: 'md' }}
              >
                <Option value="AM">AM</Option>
                <Option value="PM">PM</Option>
              </Select>
            </Box>
          </FormControl>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button variant="solid" color="primary" endDecorator={<ArrowForward />} onClick={() => setCurrentStep && setCurrentStep(1)}>
          Proceed to Complaints & History
        </Button>
      </Box>
    </Card>
  );
}
