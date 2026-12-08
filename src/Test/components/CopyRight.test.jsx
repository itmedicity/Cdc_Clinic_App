import React from 'react';
import { render, screen } from '@testing-library/react';
import CopyRight from '../../components/CopyRight';

describe('CopyRight Unit Tests', () => {
  test('renders copyright notice', () => {
    render(<CopyRight />);
    expect(screen.getByText(/Copyright © 2026 Travancore Medicity/i)).toBeInTheDocument();
  });
});
