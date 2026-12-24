export const DEMO_PAYOUT_RATE = 0.80;

export const ASSETS = [
  { symbol: "EURUSD", name: "EUR/USD", price: 1.08450, precision: 5 },
  { symbol: "GBPUSD", name: "GBP/USD", price: 1.26350, precision: 5 },
  { symbol: "USDJPY", name: "USD/JPY", price: 149.850, precision: 3 },
  { symbol: "AUDUSD", name: "AUD/USD", price: 0.65850, precision: 5 },
  { symbol: "USDCHF", name: "USD/CHF", price: 0.89250, precision: 5 },
  { symbol: "BTCUSD", name: "BTC/USD", price: 67500.00, precision: 2 },
  { symbol: "ETHUSD", name: "ETH/USD", price: 3520.00, precision: 2 }
];

export const marketState = new Map(
  ASSETS.map((asset) => [
    asset.symbol,
    {
      ...asset,
      timestamp: Date.now(),
      demo: true
    }
  ])
);
