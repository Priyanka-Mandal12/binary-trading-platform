import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';

const authService = {
  register: async (userData) => {
    const response = await api.post(API_ENDPOINTS.auth.register, userData);
    return response.data;
  },
  login: async (credentials) => {
    const response = await api.post(API_ENDPOINTS.auth.login, credentials);
    return response.data;
  },
  logout: async () => {
    const response = await api.post(API_ENDPOINTS.auth.logout);
    return response.data;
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
