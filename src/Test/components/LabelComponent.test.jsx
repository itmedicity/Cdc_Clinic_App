import React from 'react';
import { render, screen } from '@testing-library/react';
import LabelComponent from '../../components/LabelComponent';

describe('LabelComponent Unit Tests', () => {
  test('renders default label name', () => {
    render(<LabelComponent />);
    expect(screen.getByText('label')).toBeInTheDocument();
  });

  test('renders provided custom label name', () => {
    render(<LabelComponent name="Patient ID" />);
    expect(screen.getByText('Patient ID')).toBeInTheDocument();
  });

  test('renders red mandatory asterisk when mandatory prop is true', () => {
    render(<LabelComponent name="Doctor Name" mandatory={true} />);
    expect(screen.getByText('Doctor Name')).toBeInTheDocument();
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  test('does not render asterisk when mandatory is false', () => {
    render(<LabelComponent name="Remarks" mandatory={false} />);
    expect(screen.queryByText('*')).not.toBeInTheDocument();
  });
});
