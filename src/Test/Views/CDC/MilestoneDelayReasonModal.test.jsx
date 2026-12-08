import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import MilestoneDelayReasonModal, {
  LEST_DELAY_REASON_PRESETS,
  TDSC_DELAY_REASON_PRESETS
} from '../../../Views/CDC/StandardizedScales/components/MilestoneDelayReasonModal';

describe('MilestoneDelayReasonModal Unit Tests', () => {
  const lestItem = {
    id: 11,
    name: '11 Uses one word',
    start: 9,
    end: 12
  };

  const tdscItem = {
    id: 3,
    name: '3. Hold head steady',
    start: 2,
    end: 5
  };

  test('renders modal with LEST default title, item name, and age range', () => {
    render(
      <MilestoneDelayReasonModal
        open={true}
        item={lestItem}
        initialReason=""
        scaleType="LEST"
        onSave={jest.fn()}
        onClose={jest.fn()}
      />
    );

    expect(screen.getByText('⚠️ Milestone Marked as Delayed')).toBeInTheDocument();
    expect(screen.getByText('Language Evaluation Scale Trivandrum (LEST)')).toBeInTheDocument();
    expect(screen.getByText('11 Uses one word')).toBeInTheDocument();
    expect(screen.getByText('Expected Age Range: 9 to 12 months')).toBeInTheDocument();
    expect(screen.getByText('+ No words spoken yet')).toBeInTheDocument();
  });

  test('renders modal with TDSC default title, item name, and age span', () => {
    render(
      <MilestoneDelayReasonModal
        open={true}
        item={tdscItem}
        initialReason=""
        scaleType="TDSC"
        onSave={jest.fn()}
        onClose={jest.fn()}
      />
    );

    expect(screen.getByText('Trivandrum Developmental Screening Chart (TDSC)')).toBeInTheDocument();
    expect(screen.getByText('3. Hold head steady')).toBeInTheDocument();
    expect(screen.getByText('Expected Age Span: 2 to 5 months')).toBeInTheDocument();
    expect(screen.getByText('+ Poor neck/head control')).toBeInTheDocument();
  });

  test('allows typing in the textarea with fast local state updates', () => {
    render(
      <MilestoneDelayReasonModal
        open={true}
        item={lestItem}
        initialReason="Initial reason"
        scaleType="LEST"
        onSave={jest.fn()}
        onClose={jest.fn()}
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea.value).toBe('Initial reason');

    fireEvent.change(textarea, { target: { value: 'New clinical remark typed' } });
    expect(textarea.value).toBe('New clinical remark typed');
  });

  test('clicking suggestion chips appends text cleanly without duplication', () => {
    render(
      <MilestoneDelayReasonModal
        open={true}
        item={lestItem}
        initialReason=""
        scaleType="LEST"
        onSave={jest.fn()}
        onClose={jest.fn()}
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea.value).toBe('');

    // Click first chip button overlay
    const chip1 = screen.getByText('+ No words spoken yet');
    const chipAction1 = chip1.closest('.MuiChip-root')?.querySelector('button') || chip1;
    fireEvent.click(chipAction1);
    expect(textarea.value).toBe('No words spoken yet');

    // Click second chip button overlay
    const chip2 = screen.getByText('+ Expressive speech lag');
    const chipAction2 = chip2.closest('.MuiChip-root')?.querySelector('button') || chip2;
    fireEvent.click(chipAction2);
    expect(textarea.value).toBe('No words spoken yet, Expressive speech lag');

    // Clicking first chip again should not duplicate
    fireEvent.click(chipAction1);
    expect(textarea.value).toBe('No words spoken yet, Expressive speech lag');
  });

  test('calls onSave with trimmed reason when Save Delay Reason is clicked', () => {
    const handleSave = jest.fn();
    render(
      <MilestoneDelayReasonModal
        open={true}
        item={lestItem}
        initialReason=""
        scaleType="LEST"
        onSave={handleSave}
        onClose={jest.fn()}
      />
    );

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: '  Speech delay observed  ' } });

    const saveButton = screen.getByText('Save Delay Reason');
    fireEvent.click(saveButton);

    expect(handleSave).toHaveBeenCalledWith(lestItem, 'Speech delay observed');
  });

  test('calls onSave when Ctrl+Enter is pressed in textarea', () => {
    const handleSave = jest.fn();
    render(
      <MilestoneDelayReasonModal
        open={true}
        item={lestItem}
        initialReason="Needs evaluation"
        scaleType="LEST"
        onSave={handleSave}
        onClose={jest.fn()}
      />
    );

    const textarea = screen.getByRole('textbox');
    fireEvent.keyDown(textarea, { key: 'Enter', ctrlKey: true });

    expect(handleSave).toHaveBeenCalledWith(lestItem, 'Needs evaluation');
  });

  test('calls onClose when Skip for Now is clicked', () => {
    const handleClose = jest.fn();
    render(
      <MilestoneDelayReasonModal
        open={true}
        item={lestItem}
        initialReason=""
        scaleType="LEST"
        onSave={jest.fn()}
        onClose={handleClose}
      />
    );

    const skipButton = screen.getByText('Skip for Now');
    fireEvent.click(skipButton);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  test('does not render modal content when open is false', () => {
    render(
      <MilestoneDelayReasonModal
        open={false}
        item={lestItem}
        initialReason=""
        scaleType="LEST"
        onSave={jest.fn()}
        onClose={jest.fn()}
      />
    );

    expect(screen.queryByText('Language Evaluation Scale Trivandrum (LEST)')).not.toBeInTheDocument();
  });
});
