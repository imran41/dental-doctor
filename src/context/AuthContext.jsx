import { createContext, useContext, useEffect, useState } from 'react';
import { api, isBackendConfigured } from '../services/api';
import {
  getStoredToken,
  getStoredUser,
  setAuthSession,
  clearAuthSession,
} from '../services/auth';

const AuthContext = createContext(null);

export const DEMO_ADMIN_EMAIL = 'darbhangadentalclinic@gmail.com';
export const DEMO_ADMIN_PASSWORD = 'Bhawesh@3206';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    const saved = getStoredUser();

    if (!token) {
      setLoading(false);
      return;
    }

    if (token === 'demo-session-token' && saved) {
      setUser(saved);
      setLoading(false);
      return;
    }

    if (!isBackendConfigured()) {
      clearAuthSession();
      setLoading(false);
      return;
    }

    // Live mode: verify token with Google Apps Script
    api.auth.verifyToken()
      .then((res) => {
        setUser(res.user);
        setLoading(false);
      })
      .catch(() => {
        clearAuthSession();
        setUser(null);
        setLoading(false);
      });
  }, []);

  const login = async (email, password) => {
    if (isBackendConfigured()) {
      const res = await api.auth.login(email.trim().toLowerCase(), password);
      setAuthSession(res.token, res.user);
      setUser(res.user);
      return res.user;
    }

    if (
      email.trim().toLowerCase() === DEMO_ADMIN_EMAIL &&
      password === DEMO_ADMIN_PASSWORD
    ) {
      const demoUser = { email: DEMO_ADMIN_EMAIL };
      setAuthSession('demo-session-token', demoUser);
      setUser(demoUser);
      return demoUser;
    }
    throw new Error('Invalid email or password.');
  };

  const logout = async () => {
    clearAuthSession();
    setUser(null);
  };

  const forgotPassword = async (email) => {
    if (!isBackendConfigured()) {
      return { message: 'Demo mode: OTP reset requires a connected Google Apps Script backend.' };
    }
    return api.auth.forgotPassword(email);
  };

  const resetPassword = async (email, otp, newPassword) => {
    if (!isBackendConfigured()) {
      throw new Error('Demo mode: password reset requires a connected Google Apps Script backend.');
    }
    return api.auth.resetPassword(email, otp, newPassword);
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!isBackendConfigured()) {
      throw new Error('Demo mode: password change requires a connected Google Apps Script backend.');
    }
    return api.auth.changePassword(currentPassword, newPassword);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode: !isBackendConfigured(),
        login,
        logout,
        forgotPassword,
        resetPassword,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
