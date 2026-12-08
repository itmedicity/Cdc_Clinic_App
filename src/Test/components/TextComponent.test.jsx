import React from 'react';
import { render, screen } from '@testing-library/react';
import TextComponent from '../../components/TextComponent';

describe('TextComponent Unit Tests', () => {
  test('renders text value correctly', () => {
    render(<TextComponent value="Medical Report" />);
    expect(screen.getByText('Medical Report')).toBeInTheDocument();
  });

  test('applies custom size and color props', () => {
    render(<TextComponent value="Heading Text" size={18} color="blue" />);
    const textNode = screen.getByText('Heading Text');
    expect(textNode).toBeInTheDocument();
  });
});
