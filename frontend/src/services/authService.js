import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';
import { refreshMarketSocketAuth } from './socketService';

const TOKEN_KEY = 'binary-trading-session-token';

const getSessionToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const clearSessionToken = () => {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('Could not clear the authentication session:', error);
  }

  refreshMarketSocketAuth();
};

const authService = {
  hasSessionToken: () => Boolean(getSessionToken()),

  register: async (userData) => {
    const response = await api.post(API_ENDPOINTS.auth.register, userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post(API_ENDPOINTS.auth.login, credentials);
    const { token, user } = response.data;

    if (!token || !user) {
      clearSessionToken();
      throw new Error('The server did not return a valid login session.');
    }

    try {
      sessionStorage.setItem(TOKEN_KEY, token);
    } catch {
      throw new Error('Could not save the login session in this browser.');
    }

    refreshMarketSocketAuth();
    return response.data;
  },

  logout: async () => {
    try {
      const response = await api.post(API_ENDPOINTS.auth.logout);
      return response.data;
    } finally {
      clearSessionToken();
    }
  },

  getCurrentUser: async () => {
    const response = await api.get(API_ENDPOINTS.auth.currentUser);
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post(API_ENDPOINTS.auth.forgotPassword, { email });
    return response.data;
  },

  resetPassword: async (resetData) => {
    const response = await api.post(API_ENDPOINTS.auth.resetPassword, resetData);
    return response.data;
  },
};

export default authService;
