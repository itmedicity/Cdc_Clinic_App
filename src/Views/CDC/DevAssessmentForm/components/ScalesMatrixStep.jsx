import React from 'react';
import {
  Card, Typography, Box, Table, Input, Button
} from '@mui/joy';
import { Assignment, ArrowBack, ArrowForward } from '@mui/icons-material';

const SCALES = [
  { id: 'tdsc', name: 'TDSC', label: 'Trivandrum Screening' },
  { id: 'lest', name: 'LEST', label: 'Language Evaluation' },
  { id: 'ddst', name: 'DDST', label: 'Denver II Screening' },
  { id: 'vsms', name: 'VSMS', label: 'Vineland Social' },
  { id: 'tabc', name: 'TABC', label: 'Auditory Behavior' },
  { id: 'mchat', name: 'M-CHAT', label: 'Autism Screening' },
  { id: 'others', name: 'Others', label: 'Additional Tools' }
];

export default function ScalesMatrixStep({
  form,
  handleInputChange,
  setCurrentStep
}) {
  return (
    <Card variant="outlined" sx={{ p: 3, borderRadius: 'xl', boxShadow: 'sm' }}>
      <Typography level="title-md" startDecorator={<Assignment color="primary" />} sx={{ fontWeight: 800, mb: 1 }}>
        3. Standardized Scale Assessment Matrix
      </Typography>
      <Typography level="body-xs" color="neutral" sx={{ mb: 2.5 }}>
        Fill in standard developmental screening scale results, age equivalence, and specific observations.
      </Typography>

      <Box sx={{ overflowX: 'auto' }}>
        <Table variant="outlined" sx={{ '& th': { bgcolor: 'background.level1', fontWeight: 700 } }}>
          <thead>
            <tr>
              <th style={{ width: '18%' }}>Assessment Scale</th>
              <th style={{ width: '32%' }}>Result / Grading</th>
              <th>Clinical Notes & Age Equivalence</th>
            </tr>
          </thead>
          <tbody>
            {SCALES.map(scale => (
              <tr key={scale.id}>
                <td>
                  <Typography level="title-sm" sx={{ fontWeight: 800 }}>{scale.name}</Typography>
                  <Typography level="body-xs" color="neutral">{scale.label}</Typography>
                </td>
                <td>
                  <Input
                    size="sm"
                    placeholder={`Enter ${scale.name} result / grading`}
                    value={form[`${scale.id}Result`]}
                    onChange={e => handleInputChange(`${scale.id}Result`, e.target.value)}
                    sx={{ borderRadius: 'md' }}
                  />
                </td>
                <td>
                  <Input
                    size="sm"
                    placeholder={`Enter ${scale.name} clinical notes / observations`}
                    value={form[`${scale.id}Notes`]}
                    onChange={e => handleInputChange(`${scale.id}Notes`, e.target.value)}
                    sx={{ borderRadius: 'md' }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button variant="outlined" color="neutral" startDecorator={<ArrowBack />} onClick={() => setCurrentStep && setCurrentStep(1)}>
          Back
        </Button>
        <Button variant="solid" color="primary" endDecorator={<ArrowForward />} onClick={() => setCurrentStep && setCurrentStep(3)}>
          Proceed to Growth Assessment
        </Button>
      </Box>
    </Card>
  );
}
