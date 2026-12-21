export const APP_CONFIG = {
  name: 'TRADEX',
  description: 'Professional Binary Trading Platform',
  version: '1.0.0',
};

export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
};

export const SOCKET_CONFIG = {
  url: import.meta.env.VITE_SOCKET_URL || undefined,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
};

export const TRADING_CONFIG = {
  defaultAsset: 'EUR/USD',
  defaultTimeframe: '1m',
  defaultDuration: 180,
  defaultCurrency: 'USD',
};

export const CHART_CONFIG = {
  defaultHeight: 500,
  upColor: '#16c784',
  downColor: '#ea3943',
  backgroundColor: '#121821',
  textColor: '#8994a5',
  gridColor: '#202936',
};

export const PAGINATION_CONFIG = {
  defaultPage: 1,
  defaultLimit: 10,
};

export const UI_CONFIG = {
  headerHeight: 64,
  sidebarWidth: 72,
  tradingPanelWidth: 320,
};
