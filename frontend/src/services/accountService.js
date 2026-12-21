import api from './api';

const accountService = {
  // Get account balance
  getBalance: async () => {
    const response = await api.get('/account/balance');
    return response.data;
  },

  // Get account profile
  getProfile: async () => {
    const response = await api.get('/account/profile');
    return response.data;
  },

  // Update account profile
  updateProfile: async (profileData) => {
    const response = await api.put('/account/profile', profileData);
    return response.data;
  },

  // Get account transaction history
  getTransactions: async (filters = {}) => {
    const response = await api.get('/account/transactions', {
      params: filters,
    });

    return response.data;
  },
};

export default accountService;
