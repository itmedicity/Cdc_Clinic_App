import React from 'react';
import {
  Box, Typography, Button, Card, Grid, Textarea, FormLabel, FormControl,
  Input, Select, Option
} from '@mui/joy';
import { Person, Search, RotateLeft, Male, Female } from '@mui/icons-material';

import SelectPatientRecord from '../../components/SelectPatientRecord';
import { isPatientUnder2Years } from '../../utils/patientUtils';

const COMPLAINT_SUGGESTIONS = [
  'Inattention', 'Speech regression', 'Delayed milestones', 'Social delay',
  'Hyperactivity', 'Poor eye contact', 'Cartoon speech', 'Lack of words'
];

export default function DemographicsSection({
  form,
  handleInputChange,
  patients = [],
  selectedPatientId = '',
  setSelectedPatientId,
  handleSelectPatientFromSearch,
  handleComplaintChipClick,
  setForm
}) {
  const isUnder2 = isPatientUnder2Years({
    ageYears: form.ageYears,
    ageMonths: form.ageMonths,
    dob: form.dob
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>

      {/* Common Select Patient Record Component (therapy_patient Table) */}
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
              patientName: '',
              mrdNo: '',
              dob: '',
              edd: '',
              gender: '',
              ageYears: '',
              ageMonths: '',
              referredBy: '',
              informant: ''
            }));
          }
        }}
      />

      {/* Demographics Fields */}
      <Card variant="soft" color="neutral" sx={{ p: 2.5, borderRadius: 'lg', border: '1px solid', borderColor: 'divider' }}>
        <Typography level="title-sm" startDecorator={<Person />} sx={{ fontWeight: 700, mb: 2, color: 'neutral.plainColor' }}>
          Patient Demographics
        </Typography>
        <Grid container spacing={2.5}>
          <Grid xs={12} sm={6}>
            <FormControl required>
              <FormLabel sx={{ fontWeight: 600 }}>Patient Name</FormLabel>
              <Input
                placeholder="Full Name"
                startDecorator={<Person color="disabled" />}
                value={form.patientName}
                onChange={(e) => handleInputChange('patientName', e.target.value)}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>
          <Grid xs={12} sm={6}>
            <FormControl required>
              <FormLabel sx={{ fontWeight: 600 }}>MRD Number (Medical Record)</FormLabel>
              <Input
                placeholder="P-XXXXXXXX"
                value={form.mrdNo}
                onChange={(e) => handleInputChange('mrdNo', e.target.value)}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>
          <Grid xs={12} sm={6}>
            <FormControl required>
              <FormLabel sx={{ fontWeight: 600 }}>Date of Birth (DOB)</FormLabel>
              <Input
                type="date"
                value={form.dob}
                onChange={(e) => handleInputChange('dob', e.target.value)}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>
          <Grid xs={12} sm={6}>
            <FormControl required={isUnder2}>
              <FormLabel sx={{ fontWeight: 600 }}>
                Expected Date of Delivery (EDD) {isUnder2 ? (
                  <span style={{ color: '#DC2626', fontWeight: 700 }}>* (Mandatory &lt; 2 yrs)</span>
                ) : (
                  <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 400 }}>(Optional)</span>
                )}
              </FormLabel>
              <Input
                type="date"
                value={form.edd || ''}
                onChange={(e) => handleInputChange('edd', e.target.value)}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>
          <Grid xs={12} sm={6}>
            <FormControl required>
              <FormLabel sx={{ fontWeight: 600 }}>Current Age (Years & Months)</FormLabel>
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Input
                  type="number"
                  placeholder="YY"
                  value={form.ageYears}
                  onChange={(e) => handleInputChange('ageYears', e.target.value)}
                  endDecorator="yrs"
                  sx={{ flex: 1, borderRadius: 'md', bgcolor: 'background.surface' }}
                />
                <Input
                  type="number"
                  placeholder="MM"
                  value={form.ageMonths}
                  onChange={(e) => handleInputChange('ageMonths', e.target.value)}
                  endDecorator="mos"
                  sx={{ flex: 1, borderRadius: 'md', bgcolor: 'background.surface' }}
                />
              </Box>
            </FormControl>
          </Grid>

          {/* Visual Gender Selection */}
          <Grid xs={12} sm={6}>
            <FormControl required>
              <FormLabel sx={{ fontWeight: 600 }}>Gender</FormLabel>
              <Box sx={{ display: 'flex', gap: 1.5, mt: 0.5 }}>
                {[
                  { name: 'Male', code: 'M', icon: <Male />, color: '#0984e3', bg: 'rgba(9, 132, 227, 0.08)' },
                  { name: 'Female', code: 'F', icon: <Female />, color: '#e84393', bg: 'rgba(232, 67, 147, 0.08)' },
                ].map(g => {
                  const selected =
                    form.gender === g.name ||
                    form.gender === g.code ||
                    (form.gender && String(form.gender).toUpperCase() === g.code) ||
                    (form.gender && String(form.gender).toLowerCase() === g.name.toLowerCase());
                  return (
                    <Card
                      key={g.name}
                      variant={selected ? 'solid' : 'outlined'}
                      onClick={() => handleInputChange('gender', g.code)}
                      sx={{
                        flex: 1,
                        p: 1.2,
                        borderRadius: 'md',
                        cursor: 'pointer',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                        borderColor: selected ? g.color : 'divider',
                        bgcolor: selected ? g.color : 'background.surface',
                        color: selected ? '#fff' : 'text.secondary',
                        boxShadow: selected ? 'sm' : 'none',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: selected ? g.color : g.bg,
                          borderColor: g.color
                        }
                      }}
                    >
                      {g.icon}
                      <Typography level="title-sm" sx={{ color: 'inherit', fontWeight: 700 }}>
                        {g.name} ({g.code})
                      </Typography>
                    </Card>
                  );
                })}
              </Box>
            </FormControl>
          </Grid>

          <Grid xs={12} md={6}>
            <FormControl>
              <FormLabel sx={{ fontWeight: 600 }}>Assessment Date</FormLabel>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>

          <Grid xs={12} md={6}>
            <FormControl required>
              <FormLabel sx={{ fontWeight: 600 }}>Referred By</FormLabel>
              <Input
                placeholder="Physician or Self"
                value={form.referredBy}
                onChange={(e) => handleInputChange('referredBy', e.target.value)}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>

          <Grid xs={12} md={6}>
            <FormControl>
              <FormLabel sx={{ fontWeight: 600 }}>Informant</FormLabel>
              <Input
                placeholder="Parents / Self / Father / Mother"
                value={form.informant}
                onChange={(e) => handleInputChange('informant', e.target.value)}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>
        </Grid>
      </Card>

      {/* Complaints Area */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg', bgcolor: 'background.surface' }}>
        <FormControl required>
          <FormLabel sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, mb: 1 }}>
            <span>Chief Complaints</span>
            <Typography level="body-xs" color="neutral">Click tags to toggle</Typography>
          </FormLabel>

          {/* Complaint Tag Suggestions */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            {COMPLAINT_SUGGESTIONS.map(comp => {
              const isSelected = form.selectedComplaints?.includes(comp);
              return (
                <Button
                  key={comp}
                  size="sm"
                  variant={isSelected ? 'solid' : 'soft'}
                  color={isSelected ? 'primary' : 'neutral'}
                  onClick={() => handleComplaintChipClick && handleComplaintChipClick(comp)}
                  sx={{ borderRadius: 'xl', fontSize: '11px', py: 0.5, px: 1.5 }}
                >
                  {comp}
                </Button>
              );
            })}
          </Box>

          <Textarea
            minRows={3}
            placeholder="Describe primary concerns, speech delays, behavioural anomalies..."
            value={form.complaints}
            onChange={(e) => handleInputChange('complaints', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5 }}
          />
        </FormControl>
      </Card>
    </Box>
  );
}
