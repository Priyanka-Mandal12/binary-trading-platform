import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';

const toBackendSymbol = (asset) =>
  String(asset || '').replace(/[\/\s_-]/g, '').toUpperCase();

const toFrontendTrade = (trade) =>
  trade
    ? { ...trade, asset: trade.asset ? toFrontendSymbol(trade.asset) : trade.asset }
    : trade;

function toFrontendSymbol(asset) {
  const symbol = String(asset || '').replace(/[\/\s_-]/g, '').toUpperCase();
  return symbol.length === 6 ? `${symbol.slice(0, 3)}/${symbol.slice(3)}` : symbol;
}

const tradeService = {
  createTrade: async (tradeData) => {
    const response = await api.post(API_ENDPOINTS.trades.create, {
      ...tradeData,
      asset: toBackendSymbol(tradeData.asset),
    });

    return {
      ...response.data,
      trade: toFrontendTrade(response.data?.trade),
    };
  },

  getOpenTrades: async () => {
    const response = await api.get(API_ENDPOINTS.trades.open);
    return {
      ...response.data,
      trades: (response.data?.trades || []).map(toFrontendTrade),
    };
  },

  getTradeHistory: async (filters = {}) => {
    const response = await api.get(API_ENDPOINTS.trades.history, { params: filters });
    return {
      ...response.data,
      trades: (response.data?.trades || []).map(toFrontendTrade),
    };
  },

  getTradeById: async (tradeId) => {
    const response = await api.get(API_ENDPOINTS.trades.byId(tradeId));
    return {
      ...response.data,
      trade: toFrontendTrade(response.data?.trade),
    };
  },

  getTradeStatistics: async () => {
    const response = await api.get(API_ENDPOINTS.trades.statistics);
    return response.data;
  },
};

export default tradeService;
