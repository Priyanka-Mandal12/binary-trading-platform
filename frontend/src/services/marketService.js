import api from './api';

const marketService = {
  // Get available trading assets
  getAssets: async () => {
    const response = await api.get('/market/assets');
    return response.data;
  },

  // Get historical candlestick data
  getCandles: async ({ asset, timeframe, from, to }) => {
    const response = await api.get('/market/candles', {
      params: {
        asset,
        timeframe,
        from,
        to,
      },
    });

    return response.data;
  },

  // Get the latest market price
  getLatestPrice: async (asset) => {
    const response = await api.get('/market/price', {
      params: { asset },
    });

    return response.data;
  },

  // Get market status
  getMarketStatus: async () => {
    const response = await api.get('/market/status');
    return response.data;
  },
};

export default marketService;
