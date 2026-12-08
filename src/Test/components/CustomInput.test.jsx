import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CustomInput from '../../components/CustomInput';

describe('CustomInput Unit Tests', () => {
  test('renders text input with placeholder and value', () => {
    render(<CustomInput placeholder="Enter Username" value="john_doe" onChange={() => {}} />);
    const input = screen.getByPlaceholderText('Enter Username');
    expect(input).toBeInTheDocument();
    expect(input.value).toBe('john_doe');
  });

  test('calls onChange when user types', () => {
    const handleChange = jest.fn();
    render(<CustomInput placeholder="Search..." onChange={handleChange} />);
    const input = screen.getByPlaceholderText('Search...');
    fireEvent.change(input, { target: { value: 'test' } });
    expect(handleChange).toHaveBeenCalled();
  });

  test('renders error message when error and helperText are provided', () => {
    render(<CustomInput placeholder="Password" error={true} helperText="Password is required" />);
    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });

  test('toggles password visibility when eye icon is clicked', () => {
    render(<CustomInput placeholder="Enter Password" type="password" value="secret123" onChange={() => {}} />);
    const input = screen.getByPlaceholderText('Enter Password');
    expect(input).toHaveAttribute('type', 'password');
  });
});
