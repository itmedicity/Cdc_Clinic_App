import React, { useMemo } from 'react';
import { Box, Typography, Button, Autocomplete, AutocompleteOption, CircularProgress, Grid, FormControl, FormLabel, Input } from '@mui/joy';
import { RotateLeft, Person } from '@mui/icons-material';
import { useTherapyPatients } from '../../../commonApi/commonApi';

export default function SelectPatientRecord({
  selectedPatientId = '',
  selectedPtNo = '',
  onSelectPatient,
  onClear,
  patientsList = null,
  placeholder = 'Type patient name or last 4 digits of MRD number to search...',
  label = '🔍 Select Patient Record',
  size = 'sm',
  disabled = false,
  showClearButton = true,
  // Props for integrated Date Picker
  dateValue = new Date().toISOString().split('T')[0],
  onDateChange = null,
  dateLabel = '📅 Assignment Date'
}) {
  const { data: fetchedPatients = [], isLoading } = useTherapyPatients();

  // Use passed patientsList if provided, otherwise fallback to fetched API data from therapy_patient
  const patients = patientsList !== null ? patientsList : fetchedPatients;

  // Active patient ID / Pt No
  const currentValue = selectedPatientId || selectedPtNo || '';

  const selectedPatientObject = useMemo(() => {
    if (!currentValue) return null;
    return patients.find(pt =>
      String(pt.patient_id) === String(currentValue) ||
      String(pt.pt_no) === String(currentValue) ||
      String(pt.id) === String(currentValue)
    ) || null;
  }, [patients, currentValue]);

  const handleClearClick = () => {
    if (onClear) onClear();
  };

  const dynamicLabel = dateValue
    ? `${label} (Assigned on ${dateValue})`
    : label;

  return (
    <Box sx={{ p: 2, bgcolor: 'background.level1', borderRadius: 'lg', border: '1px solid rgba(0,0,0,0.06)' }}>
      {onDateChange ? (
        <Grid container spacing={2} alignItems="center">
          {/* Left Column: Assignment / Assessment Date */}
          <Grid xs={12} sm={4}>
            <FormControl size="sm">
              <FormLabel sx={{ fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', color: 'primary.plainColor' }}>
                {dateLabel}
              </FormLabel>
              <Input
                type="date"
                size={size}
                value={dateValue}
                onChange={onDateChange}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>

          {/* Right Column: Searchable Autocomplete Patient Selector */}
          <Grid xs={12} sm={8}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
              <Typography level="body-xs" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'primary.plainColor' }}>
                {dynamicLabel}
              </Typography>
              {showClearButton && currentValue && (
                <Button
                  size="sm"
                  variant="plain"
                  color="neutral"
                  startDecorator={<RotateLeft sx={{ fontSize: 16 }} />}
                  onClick={handleClearClick}
                  sx={{ fontSize: '0.75rem', p: 0 }}
                >
                  Clear Selection
                </Button>
              )}
            </Box>

            <Autocomplete
              size={size}
              options={patients}
              loading={isLoading}
              disabled={disabled || isLoading}
              value={selectedPatientObject}
              placeholder={isLoading ? 'Loading patient records...' : placeholder}
              startDecorator={isLoading ? <CircularProgress size="sm" /> : <Person color="primary" />}
              getOptionLabel={(option) => {
                if (!option) return '';
                if (typeof option === 'string') return option;
                const ptId = option.patient_id || option.pt_no || option.id;
                const name = option.ptc_ptname || option.name || `Patient (${ptId})`;
                const mrd = option.pt_no || option.mrdNo || `MRD-${ptId}`;
                const ageStr = option.ptn_yearage !== undefined && option.ptn_yearage !== null
                  ? ` | Age: ${option.ptn_yearage}y ${option.ptn_monthage || 0}m`
                  : '';
                const rawSex = option.ptc_sex || option.gender || option.sex || '';
                const genderVal = (!rawSex) ? '' :
                  (String(rawSex).toUpperCase() === 'M' || String(rawSex).toUpperCase() === 'MALE' || String(rawSex) === '1') ? 'Male' :
                    (String(rawSex).toUpperCase() === 'F' || String(rawSex).toUpperCase() === 'FEMALE' || String(rawSex) === '2') ? 'Female' : rawSex;
                const genderStr = genderVal ? ` | Gender: ${genderVal}` : '';
                return `${name} — MRD: ${mrd}${ageStr}${genderStr}`;
              }}
              filterOptions={(options, { inputValue }) => {
                if (!inputValue || !inputValue.trim()) return options;
                const term = inputValue.toLowerCase().trim();
                return options.filter(pt => {
                  const name = (pt.ptc_ptname || pt.name || '').toLowerCase();
                  const mrdStr = String(pt.pt_no || pt.mrdNo || pt.patient_id || pt.id || '').toLowerCase();
                  const mrdLast4 = mrdStr.length >= 4 ? mrdStr.slice(-4) : mrdStr;
                  const mobile = String(pt.ptc_mobile || pt.mobile || '').toLowerCase();
                  const rawSex = pt.ptc_sex || pt.gender || pt.sex || '';
                  const genderVal = (!rawSex) ? '' :
                    (String(rawSex).toUpperCase() === 'M' || String(rawSex).toUpperCase() === 'MALE' || String(rawSex) === '1') ? 'male' :
                      (String(rawSex).toUpperCase() === 'F' || String(rawSex).toUpperCase() === 'FEMALE' || String(rawSex) === '2') ? 'female' : String(rawSex).toLowerCase();

                  return (
                    name.includes(term) ||
                    mrdStr.includes(term) ||
                    mrdLast4.includes(term) ||
                    mobile.includes(term) ||
                    genderVal.includes(term)
                  );
                });
              }}
              onChange={(event, newValue) => {
                if (!newValue) {
                  if (onClear) onClear();
                } else if (onSelectPatient) {
                  onSelectPatient(newValue);
                }
              }}
              renderOption={(props, option) => {
                const ptId = option.patient_id || option.pt_no || option.id;
                const name = option.ptc_ptname || option.name || `Patient (${ptId})`;
                const mrd = option.pt_no || option.mrdNo || `MRD-${ptId}`;
                const ageStr = option.ptn_yearage !== undefined && option.ptn_yearage !== null
                  ? ` | Age: ${option.ptn_yearage}y ${option.ptn_monthage || 0}m`
                  : '';
                const rawSex = option.ptc_sex || option.gender || option.sex || '';
                const genderVal = (!rawSex) ? '' :
                  (String(rawSex).toUpperCase() === 'M' || String(rawSex).toUpperCase() === 'MALE' || String(rawSex) === '1') ? 'Male' :
                    (String(rawSex).toUpperCase() === 'F' || String(rawSex).toUpperCase() === 'FEMALE' || String(rawSex) === '2') ? 'Female' : rawSex;
                const genderStr = genderVal ? ` | Gender: ${genderVal}` : '';

                return (
                  <AutocompleteOption {...props} key={ptId} value={option}>
                    👤 {name} — MRD: {mrd}{ageStr}{genderStr}
                  </AutocompleteOption>
                );
              }}
              sx={{ borderRadius: 'md', bgcolor: 'background.surface', color: 'text.primary' }}
            />
          </Grid>
        </Grid>
      ) : (
        /* Standalone View Without Date Filter */
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography level="body-xs" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'primary.plainColor' }}>
              {label}
            </Typography>
            {showClearButton && currentValue && (
              <Button
                size="sm"
                variant="plain"
                color="neutral"
                startDecorator={<RotateLeft sx={{ fontSize: 16 }} />}
                onClick={handleClearClick}
                sx={{ fontSize: '0.75rem', p: 0 }}
              >
                Clear Selection
              </Button>
            )}
          </Box>

          <Autocomplete
            size={size}
            options={patients}
            loading={isLoading}
            disabled={disabled || isLoading}
            value={selectedPatientObject}
            placeholder={isLoading ? 'Loading patient records...' : placeholder}
            startDecorator={isLoading ? <CircularProgress size="sm" /> : <Person color="primary" />}
            getOptionLabel={(option) => {
              if (!option) return '';
              if (typeof option === 'string') return option;
              const ptId = option.patient_id || option.pt_no || option.id;
              const name = option.ptc_ptname || option.name || `Patient (${ptId})`;
              const mrd = option.pt_no || option.mrdNo || `MRD-${ptId}`;
              const ageStr = option.ptn_yearage !== undefined && option.ptn_yearage !== null
                ? ` | Age: ${option.ptn_yearage}y ${option.ptn_monthage || 0}m`
                : '';
              const rawSex = option.ptc_sex || option.gender || option.sex || '';
              const genderVal = (!rawSex) ? '' :
                (String(rawSex).toUpperCase() === 'M' || String(rawSex).toUpperCase() === 'MALE' || String(rawSex) === '1') ? 'Male' :
                  (String(rawSex).toUpperCase() === 'F' || String(rawSex).toUpperCase() === 'FEMALE' || String(rawSex) === '2') ? 'Female' : rawSex;
              const genderStr = genderVal ? ` | Gender: ${genderVal}` : '';
              return `${name} — MRD: ${mrd}${ageStr}${genderStr}`;
            }}
            filterOptions={(options, { inputValue }) => {
              if (!inputValue || !inputValue.trim()) return options;
              const term = inputValue.toLowerCase().trim();
              return options.filter(pt => {
                const name = (pt.ptc_ptname || pt.name || '').toLowerCase();
                const mrdStr = String(pt.pt_no || pt.mrdNo || pt.patient_id || pt.id || '').toLowerCase();
                const mrdLast4 = mrdStr.length >= 4 ? mrdStr.slice(-4) : mrdStr;
                const mobile = String(pt.ptc_mobile || pt.mobile || '').toLowerCase();
                const rawSex = pt.ptc_sex || pt.gender || pt.sex || '';
                const genderVal = (!rawSex) ? '' :
                  (String(rawSex).toUpperCase() === 'M' || String(rawSex).toUpperCase() === 'MALE' || String(rawSex) === '1') ? 'male' :
                    (String(rawSex).toUpperCase() === 'F' || String(rawSex).toUpperCase() === 'FEMALE' || String(rawSex) === '2') ? 'female' : String(rawSex).toLowerCase();

                return (
                  name.includes(term) ||
                  mrdStr.includes(term) ||
                  mrdLast4.includes(term) ||
                  mobile.includes(term) ||
                  genderVal.includes(term)
                );
              });
            }}
            onChange={(event, newValue) => {
              if (!newValue) {
                if (onClear) onClear();
              } else if (onSelectPatient) {
                onSelectPatient(newValue);
              }
            }}
            renderOption={(props, option) => {
              const ptId = option.patient_id || option.pt_no || option.id;
              const name = option.ptc_ptname || option.name || `Patient (${ptId})`;
              const mrd = option.pt_no || option.mrdNo || `MRD-${ptId}`;
              const ageStr = option.ptn_yearage !== undefined && option.ptn_yearage !== null
                ? ` | Age: ${option.ptn_yearage}y ${option.ptn_monthage || 0}m`
                : '';
              const rawSex = option.ptc_sex || option.gender || option.sex || '';
              const genderVal = (!rawSex) ? '' :
                (String(rawSex).toUpperCase() === 'M' || String(rawSex).toUpperCase() === 'MALE' || String(rawSex) === '1') ? 'Male' :
                  (String(rawSex).toUpperCase() === 'F' || String(rawSex).toUpperCase() === 'FEMALE' || String(rawSex) === '2') ? 'Female' : rawSex;
              const genderStr = genderVal ? ` | Gender: ${genderVal}` : '';

              return (
                <AutocompleteOption {...props} key={ptId} value={option}>
                  👤 {name} — MRD: {mrd}{ageStr}{genderStr}
                </AutocompleteOption>
              );
            }}
            sx={{ borderRadius: 'md', bgcolor: 'background.surface', color: 'text.primary' }}
          />
        </>
      )}
    </Box>
  );
}
