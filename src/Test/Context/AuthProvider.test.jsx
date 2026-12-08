import React, { useContext } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AuthContext, { AuthProvider } from '../../Context/AuthProvider';

const TestComponent = () => {
  const { auth, setAuth } = useContext(AuthContext);
  return (
    <div>
      <span data-testid="token">{auth?.accessToken || 'no-token'}</span>
      <button onClick={() => setAuth({ accessToken: 'test-token-123', userInfo: { name: 'Dr. John' } })}>
        Log In
      </button>
    </div>
  );
};

describe('AuthProvider Context Unit Tests', () => {
  test('provides initial empty auth state', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    expect(screen.getByTestId('token')).toHaveTextContent('no-token');
  });

  test('updates auth state when setAuth is called', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const button = screen.getByText('Log In');
    fireEvent.click(button);

    expect(screen.getByTestId('token')).toHaveTextContent('test-token-123');
  });
});
