import api from './api';

const tradeService = {
  // Submit a trade request to the backend
  createTrade: async (tradeData) => {
    const response = await api.post('/trades', tradeData);
    return response.data;
  },

  // Get currently open trades
  getOpenTrades: async () => {
    const response = await api.get('/trades/open');
    return response.data;
  },

  // Get trade history with optional filters
  getTradeHistory: async (filters = {}) => {
    const response = await api.get('/trades/history', {
      params: filters,
    });

    return response.data;
  },

  // Get details of a specific trade
  getTradeById: async (tradeId) => {
    const response = await api.get(`/trades/${tradeId}`);
    return response.data;
  },

  // Get trade statistics
  getTradeStatistics: async () => {
    const response = await api.get('/trades/statistics');
    return response.data;
  },
};

export default tradeService;
