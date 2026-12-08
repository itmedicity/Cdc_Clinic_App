import React, { useState, useEffect, memo } from 'react';
import {
  Modal,
  ModalDialog,
  ModalClose,
  Box,
  Typography,
  Divider,
  FormControl,
  FormLabel,
  Textarea,
  Chip,
  Button
} from '@mui/joy';

// Clinical preset suggestions for LEST (Language Evaluation Scale Trivandrum)
export const LEST_DELAY_REASON_PRESETS = [
  'No words spoken yet',
  'Uses gestures / pointing only',
  'Lack of auditory response',
  'Limited vocalization',
  'Speech regression',
  'Otitis media / hearing concern',
  'Expressive speech lag',
  'Inattention to sounds'
];

// Clinical preset suggestions for TDSC (Trivandrum Developmental Screening Chart)
export const TDSC_DELAY_REASON_PRESETS = [
  'Poor neck/head control',
  'Not rolling over',
  'Unable to sit without support',
  'Not standing with support',
  'Unable to walk alone',
  'Immature grasp / No pincer grasp',
  'Does not transfer objects hand to hand',
  'Social smile absent',
  'Does not follow moving object',
  'Lack of response to sound/bell',
  'Speech & language delay',
  'Hypotonia / Muscle weakness'
];

/**
 * Common Reusable Modal Component for entering and editing reason for milestone delay.
 * 
 * PERFORMANCE OPTIMIZATION:
 * Manages typing input state locally so that typing into the Textarea does NOT re-render
 * the entire parent form (LestForm / TdscForm) with its large SVG charts and data tables.
 * Saves directly on submit or via Ctrl/Cmd + Enter.
 */
function MilestoneDelayReasonModal({
  open,
  item,
  initialReason = '',
  scaleType = 'LEST',
  scaleTitle,
  ageLabel,
  placeholder,
  suggestions,
  onSave,
  onClose
}) {
  const isTdsc = String(scaleType).toUpperCase() === 'TDSC';

  // Resolved configurations
  const resolvedScaleTitle = scaleTitle || (isTdsc
    ? 'Trivandrum Developmental Screening Chart (TDSC)'
    : 'Language Evaluation Scale Trivandrum (LEST)');

  const resolvedAgeLabel = ageLabel || (isTdsc ? 'Expected Age Span' : 'Expected Age Range');

  const resolvedPlaceholder = placeholder || (isTdsc
    ? 'Enter specific clinical reason for delay (e.g. poor neck control, unable to stand, delayed pincer grasp)...'
    : 'Enter specific clinical reason for delay (e.g. child does not vocalize syllables, uses pointing only, lack of response to sounds)...');

  const resolvedSuggestions = suggestions || (isTdsc ? TDSC_DELAY_REASON_PRESETS : LEST_DELAY_REASON_PRESETS);

  // Local state for reason text to isolate typing re-renders from large parent components
  const [reason, setReason] = useState('');

  // Sync internal state whenever the active milestone item or initialReason changes
  useEffect(() => {
    if (open && item) {
      setReason(initialReason || '');
    }
  }, [open, item, initialReason]);

  const handleSuggestionClick = (preset) => {
    setReason(prev => {
      const trimmed = (prev || '').trim();
      if (!trimmed) return preset;
      // Prevent duplicate chip suggestions if already added
      const parts = trimmed.split(',').map(s => s.trim().toLowerCase());
      if (parts.includes(preset.toLowerCase())) return prev;
      return `${trimmed}, ${preset}`;
    });
  };

  const handleSave = () => {
    if (!item) return;
    onSave?.(item, reason.trim());
  };

  const handleKeyDown = (e) => {
    // Quick save shortcut: Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    }
  };

  const isModalOpen = Boolean(open && item);

  return (
    <Modal
      open={isModalOpen}
      onClose={onClose}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1500,
        p: 2
      }}
    >
      <ModalDialog
        variant="outlined"
        sx={{
          width: '100%',
          maxWidth: 540,
          borderRadius: 'xl',
          boxShadow: 'lg',
          p: 3
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Box>
            <Typography
              level="title-lg"
              sx={{
                fontWeight: 800,
                color: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}
            >
              ⚠️ Milestone Marked as Delayed
            </Typography>
            <Typography level="body-xs" color="neutral">
              {resolvedScaleTitle}
            </Typography>
          </Box>
          <ModalClose sx={{ position: 'static' }} />
        </Box>

        <Divider sx={{ my: 1.5 }} />

        {item && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ p: 1.5, bgcolor: '#FEF2F2', borderRadius: 'md', border: '1px solid #FECACA' }}>
              <Typography level="body-sm" sx={{ fontWeight: 800, color: '#991B1B' }}>
                {item.name}
              </Typography>
              <Typography level="body-xs" sx={{ color: '#B91C1C', mt: 0.3 }}>
                {resolvedAgeLabel}: {item.start} to {item.end} months
              </Typography>
            </Box>

            <FormControl>
              <FormLabel sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                Reason for Delay / Clinical Observation <span style={{ color: '#DC2626' }}>*</span>
              </FormLabel>
              <Textarea
                minRows={3}
                placeholder={resolvedPlaceholder}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                onKeyDown={handleKeyDown}
                sx={{ borderRadius: 'md' }}
                autoFocus
              />
            </FormControl>

            {/* Quick clinical presets chips */}
            {resolvedSuggestions && resolvedSuggestions.length > 0 && (
              <Box>
                <Typography level="body-xs" color="neutral" sx={{ mb: 0.8, fontWeight: 600 }}>
                  Quick Suggestions:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                  {resolvedSuggestions.map(preset => (
                    <Chip
                      key={preset}
                      size="sm"
                      variant="soft"
                      color="neutral"
                      onClick={() => handleSuggestionClick(preset)}
                      sx={{
                        cursor: 'pointer',
                        userSelect: 'none',
                        '&:hover': { bgcolor: 'primary.softHover' }
                      }}
                    >
                      + {preset}
                    </Chip>
                  ))}
                </Box>
              </Box>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 1 }}>
              <Button
                variant="outlined"
                color="neutral"
                onClick={onClose}
              >
                Skip for Now
              </Button>
              <Button
                variant="solid"
                color="danger"
                onClick={handleSave}
                sx={{ fontWeight: 700 }}
              >
                Save Delay Reason
              </Button>
            </Box>
          </Box>
        )}
      </ModalDialog>
    </Modal>
  );
}

export default memo(MilestoneDelayReasonModal);
