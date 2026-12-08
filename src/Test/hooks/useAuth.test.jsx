import React from 'react';
import { renderHook } from '@testing-library/react';
import useAuth from '../../hooks/useAuth';
import AuthContext, { AuthProvider } from '../../Context/AuthProvider';

describe('useAuth Hook Unit Tests', () => {
  test('returns auth context value when wrapped in AuthProvider', () => {
    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.auth).toEqual({ accessToken: null, userInfo: null });
    expect(typeof result.current.setAuth).toBe('function');
  });
});
