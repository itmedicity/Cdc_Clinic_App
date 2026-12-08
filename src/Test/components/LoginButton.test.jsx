import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LoginButton from '../../components/LoginButton';

describe('LoginButton Component Unit Tests', () => {
  test('renders "Login Here" button text', () => {
    render(<LoginButton onClick={() => {}} />);
    expect(screen.getByText('Login Here')).toBeInTheDocument();
  });

  test('triggers onClick handler when clicked', () => {
    const handleClick = jest.fn();
    render(<LoginButton onClick={handleClick} />);
    
    const buttonElement = screen.getByText('Login Here');
    fireEvent.click(buttonElement);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
