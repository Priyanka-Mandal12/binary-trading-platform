import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';

const marketService = {
  getAssets: async () => {
    const response = await api.get(API_ENDPOINTS.market.assets);
    return response.data;
  },
  getCandles: async ({ asset, timeframe, from, to }) => {
    const response = await api.get(API_ENDPOINTS.market.candles, {
      params: { asset, timeframe, from, to },
    });
    return response.data;
  },
  getLatestPrice: async (asset) => {
    const response = await api.get(API_ENDPOINTS.market.price, {
      params: { asset },
    });
    return response.data;
  },
  getMarketStatus: async () => {
    const response = await api.get(API_ENDPOINTS.market.status);
    return response.data;
  },
};

export default marketService;
