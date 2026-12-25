import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';

const toBackendSymbol = (asset) =>
  String(asset || '').replace(/[\u002f\s_-]/g, '').toUpperCase();

function toFrontendSymbol(asset) {
  const symbol = String(asset || '').replace(/[\u002f\s_-]/g, '').toUpperCase();
  return symbol.length === 6 ? `${symbol.slice(0, 3)}/${symbol.slice(3)}` : symbol;
}

export const normalizeTrade = (trade) => {
  if (!trade) return trade;

  const openedAt = trade.openedAt;
  const settledAt = trade.settledAt ?? trade.closedAt;
  const expiryTime = trade.expiryTime ?? trade.expiryAt;

  return {
    ...trade,
    asset: trade.asset ? toFrontendSymbol(trade.asset) : trade.asset,
    openedAt: openedAt ? new Date(openedAt).toISOString() : openedAt,
    expiryAt: expiryTime ? new Date(expiryTime).toISOString() : expiryTime,
    closedAt: settledAt ? new Date(settledAt).toISOString() : settledAt,
    payoutPercentage:
      trade.payoutRate !== undefined && trade.payoutRate !== null
        ? Number(trade.payoutRate) * 100
        : trade.payoutPercentage,
    profitLoss: trade.profit ?? trade.profitLoss,
    currency: trade.currency || 'USD',
    markerTime: openedAt ? Math.floor(new Date(openedAt).getTime() / 1000) : trade.markerTime,
  };
};

const tradeService = {
  createTrade: async (tradeData) => {
    const response = await api.post(API_ENDPOINTS.trades.create, {
      ...tradeData,
      asset: toBackendSymbol(tradeData.asset),
    });

    return {
      ...response.data,
      trade: normalizeTrade(response.data?.trade),
    };
  },

  getOpenTrades: async () => {
    const response = await api.get(API_ENDPOINTS.trades.open);
    return {
      ...response.data,
      trades: (response.data?.trades || []).map(normalizeTrade),
    };
  },

  getTradeHistory: async (filters = {}) => {
    const response = await api.get(API_ENDPOINTS.trades.history, { params: filters });
    return {
      ...response.data,
      trades: (response.data?.trades || []).map(normalizeTrade),
    };
  },

  getTradeById: async (tradeId) => {
    const response = await api.get(API_ENDPOINTS.trades.byId(tradeId));
    return {
      ...response.data,
      trade: normalizeTrade(response.data?.trade),
    };
  },

  getTradeStatistics: async () => {
    const response = await api.get(API_ENDPOINTS.trades.statistics);
    return response.data;
  },
};

export default tradeService;
