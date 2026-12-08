import React from 'react';
import {
  Box, Typography, Button, Grid,
  FormControl, FormLabel, Input,
  Modal, ModalDialog, ModalClose, DialogTitle, Stack
} from '@mui/joy';
import { useColorScheme } from '@mui/joy/styles';
import { CheckCircle } from '@mui/icons-material';
import DoctorEmployeeSelect from '../Masters/DoctorEmployeeSelect';
import { useDoctorEmployees } from '../../../commonApi/commonApi';
import { warningNofity } from '../../Constant/Constant';

const AddGrowthVisitModal = ({
  open,
  onClose,
  plotter = {},
  newVisitData = {},
  setNewVisitData,
  onSave,
  isSavingVisit = false
}) => {
  const { mode, systemMode } = useColorScheme();
  const isDark = (mode === 'system' ? systemMode : mode) === 'dark';

  const calculatedBmi = React.useMemo(() => {
    const h = Number(newVisitData.heightCm);
    const w = Number(newVisitData.weightKg);
    if (h > 0 && w > 0) {
      const hM = h / 100;
      return Math.round((w / (hM * hM)) * 10) / 10;
    }
    return 0;
  }, [newVisitData.heightCm, newVisitData.weightKg]);

  const ageMonthsNum = Number(newVisitData.ageMonths) || 0;
  const ageYrsStr = (ageMonthsNum / 12).toFixed(1);

  const { data: doctorEmpList = [] } = useDoctorEmployees();

  const selectedEmId = React.useMemo(() => {
    const emId = newVisitData.em_id || plotter.em_id;
    const exName = newVisitData.examinerName || plotter.examinerName;
    if (emId) {
      const match = doctorEmpList.find(e => Number(e.em_id) === Number(emId));
      return match ? match.em_id : emId;
    }
    if (exName) {
      const match = doctorEmpList.find(
        e => e.em_name?.trim().toLowerCase() === exName?.trim().toLowerCase()
      );
      return match ? match.em_id : null;
    }
    return null;
  }, [newVisitData.em_id, newVisitData.examinerName, plotter.em_id, plotter.examinerName, doctorEmpList]);

  const handleSaveClick = () => {
    const activeExaminer = newVisitData.examinerName || plotter.examinerName || '';
    const activeEmId = newVisitData.em_id || plotter.em_id || null;
    if (!activeExaminer && !activeEmId) {
      warningNofity('Examiner / Physician Name is mandatory before submitting growth visit entry!');
      return;
    }
    if (onSave) {
      onSave();
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalDialog variant="outlined" size="lg" sx={{ borderRadius: 'xl', p: 3, maxWidth: 520, width: '100%' }}>
        <ModalClose />
        <DialogTitle sx={{ fontWeight: 800, color: 'primary.plainColor' }}>
          ➕ Record New Visit Growth Vitals
        </DialogTitle>
        <Typography level="body-xs" sx={{ color: 'text.secondary', mb: 2 }}>
          Insert vitals when patient visits next time to automatically update growth curves and plot trajectory history for {plotter.name} ({plotter.mrdNo}).
        </Typography>

        <Stack spacing={2}>
          <FormControl>
            <FormLabel sx={{ fontWeight: 700 }}>Visit Date</FormLabel>
            <Input
              type="date"
              value={newVisitData.date || ''}
              onChange={e => setNewVisitData({ ...newVisitData, date: e.target.value })}
            />
          </FormControl>

          <DoctorEmployeeSelect
            label="Examiner / Physician Name"
            placeholder="Select Dr. / Examiner..."
            value={selectedEmId}
            onChange={(val, selectedEmp) => {
              const docName = selectedEmp?.em_name || '';
              setNewVisitData(prev => ({
                ...prev,
                em_id: val || null,
                examinerName: docName
              }));
            }}
            required
            size="md"
          />

          <Grid container spacing={2}>
            <Grid xs={6}>
              <FormControl>
                <FormLabel sx={{ fontWeight: 700 }}>
                  Age (Months) <span style={{ fontWeight: 500, fontSize: '11px', color: '#0284C7' }}>({ageYrsStr} Yrs)</span>
                </FormLabel>
                <Input
                  type="number"
                  min="0"
                  max="216"
                  value={newVisitData.ageMonths ?? ''}
                  onChange={e => setNewVisitData({ ...newVisitData, ageMonths: e.target.value })}
                />
              </FormControl>
            </Grid>
            <Grid xs={6}>
              <FormControl>
                <FormLabel sx={{ fontWeight: 700 }}>Head Circumference (cm)</FormLabel>
                <Input
                  type="number"
                  step="0.1"
                  value={newVisitData.headCircCm ?? ''}
                  onChange={e => setNewVisitData({ ...newVisitData, headCircCm: e.target.value })}
                />
              </FormControl>
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid xs={6}>
              <FormControl>
                <FormLabel sx={{ fontWeight: 700 }}>Length / Height (cm)</FormLabel>
                <Input
                  type="number"
                  step="0.1"
                  value={newVisitData.heightCm ?? ''}
                  onChange={e => setNewVisitData({ ...newVisitData, heightCm: e.target.value })}
                />
              </FormControl>
            </Grid>
            <Grid xs={6}>
              <FormControl>
                <FormLabel sx={{ fontWeight: 700 }}>Weight (kg)</FormLabel>
                <Input
                  type="number"
                  step="0.1"
                  value={newVisitData.weightKg ?? ''}
                  onChange={e => setNewVisitData({ ...newVisitData, weightKg: e.target.value })}
                />
              </FormControl>
            </Grid>
          </Grid>

          {calculatedBmi > 0 && (
            <Box
              sx={{
                p: 1.5,
                bgcolor: isDark ? 'rgba(56, 189, 248, 0.15)' : '#F0F9FF',
                borderRadius: 'md',
                border: isDark ? '1px solid #0284C7' : '1px solid #BAE6FD',
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center'
              }}
            >
              <Typography level="body-xs" sx={{ fontWeight: 700, color: isDark ? '#e0f2fe' : '#0369A1' }}>
                Calculated BMI:
              </Typography>
              <Typography level="title-sm" sx={{ fontWeight: 900, color: isDark ? '#38bdf8' : '#0284C7' }}>
                {calculatedBmi} kg/m²
              </Typography>
            </Box>
          )}

          <FormControl>
            <FormLabel sx={{ fontWeight: 700 }}>Clinical Notes</FormLabel>
            <Input
              placeholder="e.g. Follow-up Routine Checkup"
              value={newVisitData.notes || ''}
              onChange={e => setNewVisitData({ ...newVisitData, notes: e.target.value })}
            />
          </FormControl>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 2 }}>
            <Button variant="outlined" color="neutral" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="solid"
              color="primary"
              loading={isSavingVisit}
              disabled={isSavingVisit}
              onClick={handleSaveClick}
              startDecorator={<CheckCircle />}
            >
              Save Visit Entry & Plot Curves
            </Button>
          </Box>
        </Stack>
      </ModalDialog>
    </Modal>
  );
};

export default AddGrowthVisitModal;
