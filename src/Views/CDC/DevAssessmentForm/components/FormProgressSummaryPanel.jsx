import React from 'react';
import {
  Card, Typography, Box, Chip, Divider, Button
} from '@mui/joy';
import { Assignment, RotateLeft, Print } from '@mui/icons-material';

export default function FormProgressSummaryPanel({
  completenessPercentage = 0,
  form,
  handleReset,
  setIsPreviewOpen
}) {
  return (
    <Box sx={{ width: { xs: '100%', md: 320 }, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Card variant="solid" color="primary" invertedColors sx={{ p: 2.5, borderRadius: 'xl', boxShadow: 'md' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography level="title-md" sx={{ fontWeight: 800 }}>Form Progress</Typography>
          <Chip color="primary" variant="solid">{completenessPercentage}%</Chip>
        </Box>
        <Box sx={{ height: 8, bgcolor: 'rgba(255,255,255,0.2)', borderRadius: 4, overflow: 'hidden', mb: 2 }}>
          <Box sx={{ height: '100%', width: `${completenessPercentage}%`, bgcolor: '#ffffff', transition: 'width 0.3s' }} />
        </Box>
        <Typography level="body-xs" sx={{ opacity: 0.9 }}>
          {completenessPercentage === 100 ? '✅ All sections completed!' : 'Fill required fields to complete documentation.'}
        </Typography>
      </Card>

      {/* Quick Live Preview Sheet */}
      <Card variant="outlined" sx={{ p: 2, borderRadius: 'xl', bgcolor: 'background.surface' }}>
        <Typography level="title-sm" startDecorator={<Assignment />} sx={{ fontWeight: 800, mb: 1.5 }}>
          Current Record Preview
        </Typography>
        <Divider sx={{ mb: 1.5 }} />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, fontSize: '0.825rem' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography level="body-xs" color="neutral">Child Name:</Typography>
            <Typography level="body-xs" sx={{ fontWeight: 700 }}>{form.name || '-'}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography level="body-xs" color="neutral">MRD No:</Typography>
            <Typography level="body-xs" sx={{ fontWeight: 700 }}>{form.mrdNo || '-'}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography level="body-xs" color="neutral">Date / Time:</Typography>
            <Typography level="body-xs" sx={{ fontWeight: 700 }}>{form.date} ({form.time ? `${form.time} ${form.timePeriod}` : '-'})</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography level="body-xs" color="neutral">Gender / Age:</Typography>
            <Typography level="body-xs" sx={{ fontWeight: 700 }}>{form.gender || '-'}, {form.ageYears || 0}y {form.ageMonths || 0}m</Typography>
          </Box>
          <Divider sx={{ my: 0.5 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography level="body-xs" color="neutral">TDSC Result:</Typography>
            <Typography level="body-xs" color={form.tdscResult ? 'primary' : 'neutral'} sx={{ fontWeight: 700 }}>{form.tdscResult || '-'}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography level="body-xs" color="neutral">LEST Result:</Typography>
            <Typography level="body-xs" color={form.lestResult ? 'primary' : 'neutral'} sx={{ fontWeight: 700 }}>{form.lestResult || '-'}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography level="body-xs" color="neutral">DDST Result:</Typography>
            <Typography level="body-xs" color={form.ddstResult ? 'primary' : 'neutral'} sx={{ fontWeight: 700 }}>{form.ddstResult || '-'}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography level="body-xs" color="neutral">Weight / Height:</Typography>
            <Typography level="body-xs" sx={{ fontWeight: 700 }}>{form.weight ? `${form.weight} kg` : '-'} / {form.heightLength ? `${form.heightLength} cm` : '-'}</Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
          <Button size="sm" variant="soft" color="neutral" fullWidth startDecorator={<RotateLeft />} onClick={handleReset}>
            Reset
          </Button>
          <Button size="sm" variant="solid" color="primary" fullWidth startDecorator={<Print />} onClick={() => setIsPreviewOpen && setIsPreviewOpen(true)}>
            Print
          </Button>
        </Box>
      </Card>
    </Box>
  );
}
