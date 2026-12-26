import { ASSETS, marketState } from "../data/demoMarket.js";

export function getMarketAssets() {
  return ASSETS.map(({ symbol, name, precision }) => ({
    symbol,
    name,
    precision,
    demo: true
  }));
}

export function getMarketPrice(symbol) {
  const asset = marketState.get(symbol);

  if (!asset) {
    throw new Error("Unsupported market asset");
  }

  return {
    asset: symbol,
    price: asset.price,
    timestamp: asset.timestamp,
    demo: true
  };
}

// Demo prices move independently of customer positions and platform exposure.
export function processMarketTick(exposureSnapshot) {
  if (
    !exposureSnapshot ||
    !Number.isFinite(exposureSnapshot.buyInvestment) ||
    !Number.isFinite(exposureSnapshot.sellInvestment)
  ) {
    throw new Error("A valid platform exposure snapshot is required");
  }

  // Exposure is received as Engine 1 context only.
  // It must never influence simulated market price movement.
  const updates = [];

  for (const [symbol, asset] of marketState.entries()) {
    const movement = (Math.random() - 0.5) * asset.price * 0.00025;
    const nextPrice = Math.max(asset.price + movement, 0.00001);

    asset.price = Number(nextPrice.toFixed(asset.precision));
    asset.timestamp = Date.now();

    const update = {
      asset: symbol,
      price: asset.price,
      timestamp: asset.timestamp,
      demo: true
    };

    updates.push(update);
  }

  return updates;
}
