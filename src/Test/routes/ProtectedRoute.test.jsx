import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../../routes/ProtectedRoute';
import useValidateToken from '../../hooks/useValidateToken';

jest.mock('../../hooks/useValidateToken');

describe('ProtectedRoute Route Unit Tests', () => {
  test('renders outlet content when user token is valid', () => {
    useValidateToken.mockReturnValue({ isValid: true, isLoading: false });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  test('redirects to home route when token is invalid', () => {
    useValidateToken.mockReturnValue({ isValid: false, isLoading: false });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/" element={<div>Home Login Page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Home Login Page')).toBeInTheDocument();
  });
});
