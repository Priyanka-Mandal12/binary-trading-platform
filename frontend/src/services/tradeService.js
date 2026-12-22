import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';

const tradeService = {
  createTrade: async (tradeData) => {
    const response = await api.post(API_ENDPOINTS.trades.create, tradeData);
    return response.data;
  },
  getOpenTrades: async () => {
    const response = await api.get(API_ENDPOINTS.trades.open);
    return response.data;
  },
  getTradeHistory: async (filters = {}) => {
    const response = await api.get(API_ENDPOINTS.trades.history, {
      params: filters,
    });
    return response.data;
  },
  getTradeById: async (tradeId) => {
    const response = await api.get(API_ENDPOINTS.trades.byId(tradeId));
    return response.data;
  },
  getTradeStatistics: async () => {
    const response = await api.get(API_ENDPOINTS.trades.statistics);
    return response.data;
  },
};

export default tradeService;
