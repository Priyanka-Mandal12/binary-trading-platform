import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';

const toBackendSymbol = (asset) =>
  String(asset || '').replace(/[\x2f\s_-]/g, '').toUpperCase();

const toFrontendSymbol = (asset) => {
  const symbol = String(asset || '').replace(/[\x2f\s_-]/g, '').toUpperCase();
  return symbol.length === 6 ? `${symbol.slice(0, 3)}/${symbol.slice(3)}` : symbol;
};

const marketService = {
  getAssets: async () => {
    const response = await api.get(API_ENDPOINTS.market.assets);

    return {
      ...response.data,
      assets: (response.data?.assets || []).map((asset) => ({
        ...asset,
        symbol: toFrontendSymbol(asset.symbol),
        category:
          asset.category ||
          (String(asset.symbol).toUpperCase().startsWith('BTC') ||
          String(asset.symbol).toUpperCase().startsWith('ETH')
            ? 'crypto'
            : 'forex'),
      })),
    };
  },

  getCandles: async ({ asset, timeframe, from, to }) => {
    const response = await api.get(API_ENDPOINTS.market.candles, {
      params: { asset: toBackendSymbol(asset), timeframe, from, to },
    });
    return response.data;
  },

  getLatestPrice: async (asset) => {
    const response = await api.get(API_ENDPOINTS.market.price, {
      params: { asset: toBackendSymbol(asset) },
    });
    return response.data;
  },

  getMarketStatus: async () => {
    const response = await api.get(API_ENDPOINTS.market.status);
    return response.data;
  },
};

export default marketService;
