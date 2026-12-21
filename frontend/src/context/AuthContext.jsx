import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshUser = useCallback(async () => {
    try {
      const response = await authService.getCurrentUser();
      const currentUser = response.user ?? response;

      setUser(currentUser);
      return currentUser;
    } catch (err) {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      await refreshUser();
      setLoading(false);
    };

    initializeAuth();
  }, [refreshUser]);

  const login = useCallback(
    async (credentials) => {
      setError(null);

      try {
        const response = await authService.login(credentials);

        if (response.user) {
          setUser(response.user);
        } else {
          await refreshUser();
        }

        return response;
      } catch (err) {
        setError(err.response?.data?.message || 'Login failed. Please try again.');
        throw err;
      }
    },
    [refreshUser]
  );

  const register = useCallback(async (userData) => {
    setError(null);

    try {
      return await authService.register(userData);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setError(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, error, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }

  return context;
}

export default AuthContext;
