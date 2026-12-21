const DEMO_ASSET_PRICES = {
  'EUR/USD': 1.085,
  'GBP/USD': 1.265,
  'USD/JPY': 149.5,
  'AUD/USD': 0.655,
  'USD/CHF': 0.875,
  'BTC/USD': 65000,
  'ETH/USD': 3200,
};

const TIMEFRAME_SECONDS = {
  '5s': 5,
  '15s': 15,
  '30s': 30,
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1h': 3600,
  '4h': 14400,
  '1d': 86400,
};

const demoMarketService = {
  getCandles: async ({ asset, timeframe }) => {
    const interval = TIMEFRAME_SECONDS[timeframe] || 60;
    const basePrice = DEMO_ASSET_PRICES[asset] || 1.0;
    const volatility = basePrice * 0.001;

    const now = Math.floor(Date.now() / 1000);
    const currentCandleTime = Math.floor(now / interval) * interval;
    let previousClose = basePrice;

    const candles = Array.from({ length: 120 }, (_, index) => {
      const time = currentCandleTime - (119 - index) * interval;
      const open = previousClose;
      const change = (Math.random() - 0.5) * volatility;
      const close = Math.max(open + change, basePrice * 0.0001);

      const high = Math.max(open, close) + Math.random() * volatility * 0.3;

      const low = Math.min(open, close) - Math.random() * volatility * 0.3;

      previousClose = close;

      return {
        time,
        open: Number(open.toFixed(6)),
        high: Number(high.toFixed(6)),
        low: Number(low.toFixed(6)),
        close: Number(close.toFixed(6)),
      };
    });

    return { candles };
  },
};

export default demoMarketService;
