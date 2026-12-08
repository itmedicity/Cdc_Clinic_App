import React from 'react';
import {
  Box, Typography, Button, Card, Grid, Textarea, FormLabel, FormControl,
  Input
} from '@mui/joy';
import { ChildCare } from '@mui/icons-material';

export default function BirthMedicalHistorySection({ form, handleInputChange }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
      <Card variant="soft" color="neutral" sx={{ p: 2.5, borderRadius: 'lg', border: '1px solid', borderColor: 'divider' }}>
        <Typography level="title-sm" startDecorator={<ChildCare />} sx={{ fontWeight: 700, mb: 2.5 }}>
          Birth & Perinatal Events
        </Typography>

        <Grid container spacing={3.5} sx={{ mb: 1.5 }}>
          {/* Birth Weight Numeric Input */}
          <Grid xs={12} md={6}>
            <FormControl required>
              <FormLabel sx={{ fontWeight: 600 }}>Birth Weight (kg)</FormLabel>
              <Input
                type="number"
                step="0.01"
                placeholder="e.g. 2.85"
                value={form.birthWeight}
                onChange={(e) => handleInputChange('birthWeight', e.target.value)}
                endDecorator={<Typography level="body-xs" color="neutral" sx={{ fontWeight: 'bold' }}>kg</Typography>}
                sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
              />
            </FormControl>
          </Grid>

          {/* Birth Order Segmented Control */}
          <Grid xs={12} md={6}>
            <FormControl>
              <FormLabel sx={{ fontWeight: 600 }}>Birth Order</FormLabel>
              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                {['1', '2', '3', '4', '5+'].map(order => {
                  const isSelected = form.birthOrder === order;
                  return (
                    <Button
                      key={order}
                      size="sm"
                      variant={isSelected ? 'solid' : 'outlined'}
                      color={isSelected ? 'primary' : 'neutral'}
                      onClick={() => handleInputChange('birthOrder', order)}
                      sx={{ flex: 1, borderRadius: 'md', bgcolor: isSelected ? undefined : 'background.surface' }}
                    >
                      {order}
                    </Button>
                  );
                })}
              </Box>
            </FormControl>
          </Grid>
        </Grid>

        {/* Antenatal Textarea */}
        <FormControl sx={{ mb: 2.5 }}>
          <FormLabel sx={{ fontWeight: 600, mb: 1 }}>Antenatal History</FormLabel>
          <Textarea
            minRows={2.5}
            placeholder="Enter antenatal history, pregnancy complications, GDM, pre-eclampsia, etc."
            value={form.antenatal}
            onChange={(e) => handleInputChange('antenatal', e.target.value)}
            sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
          />
        </FormControl>

        {/* Natal Delivery Details Textarea */}
        <FormControl sx={{ mb: 2.5 }}>
          <FormLabel sx={{ fontWeight: 600, mb: 1 }}>Natal Delivery Details</FormLabel>
          <Textarea
            minRows={2.5}
            placeholder="Enter natal delivery details, birth presentation, LSCS/NVD, APGAR scores, etc."
            value={form.natal}
            onChange={(e) => handleInputChange('natal', e.target.value)}
            sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
          />
        </FormControl>

        {/* Postnatal Events Textarea */}
        <FormControl>
          <FormLabel sx={{ fontWeight: 600, mb: 1 }}>Postnatal Events</FormLabel>
          <Textarea
            minRows={2.5}
            placeholder="Enter postnatal events, NICU admissions, jaundice, phototherapy, seizures, etc."
            value={form.postnatal}
            onChange={(e) => handleInputChange('postnatal', e.target.value)}
            sx={{ borderRadius: 'md', bgcolor: 'background.surface' }}
          />
        </FormControl>
      </Card>

      {/* Past History */}
      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 'lg' }}>
        <FormControl>
          <FormLabel sx={{ fontWeight: 700, mb: 1 }}>Past Medical / Surgical History</FormLabel>
          <Textarea
            minRows={2.5}
            placeholder="Specify seizures, recurrent ear infections, prior hospitalizations, allergies, or surgeries..."
            value={form.pastHistory}
            onChange={(e) => handleInputChange('pastHistory', e.target.value)}
            sx={{ borderRadius: 'md', p: 1.5 }}
          />
        </FormControl>
      </Card>
    </Box>
  );
}
