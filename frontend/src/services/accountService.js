import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';

const accountService = {
  getBalance: async () => {
    const response = await api.get(API_ENDPOINTS.account.balance);
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get(API_ENDPOINTS.account.profile);
    return response.data;
  },
  updateProfile: async (profileData) => {
    const response = await api.put(API_ENDPOINTS.account.profile, profileData);
    return response.data;
  },
  getTransactions: async (filters = {}) => {
    const response = await api.get(API_ENDPOINTS.account.transactions, {
      params: filters,
    });
    return response.data;
  },
};

export default accountService;
