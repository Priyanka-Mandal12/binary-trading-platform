/**
 * PROVISIONAL FRONTEND/BACKEND CONTRACT
 * Backend team must confirm routes, event names and payload schemas.
 */
export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    currentUser: '/auth/me',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  account: {
    balance: '/account/balance',
    profile: '/account/profile',
    transactions: '/account/transactions',
  },
  market: {
    assets: '/market/assets',
    candles: '/market/candles',
    price: '/market/price',
    status: '/market/status',
  },
  trades: {
    create: '/trades',
    open: '/trades/open',
    history: '/trades/history',
    statistics: '/trades/statistics',
    byId: (id) => `/trades/${encodeURIComponent(id)}`,
  },
  exposure: {
    snapshot: '/exposure',
  },
};

export const SOCKET_EVENTS = {
  MARKET_PRICE: 'market:price',
  MARKET_CANDLE: 'market:candle',
  TRADE_UPDATE: 'trade:update',
  TRADE_SETTLED: 'trade:settled',
  ACCOUNT_BALANCE: 'account:balance',
  EXPOSURE_UPDATE: 'exposure:update',
};

/**
 * Expected provisional payloads:
 * market:price     { asset, price, timestamp }
 * market:candle    { asset, timeframe, candle }
 * trade:update     { trade }
 * trade:settled    { trade }
 * account:balance  { balance, currency }
 * exposure:update  { exposure, timestamp }
 *
 * These names and shapes are not backend-confirmed.
 */
