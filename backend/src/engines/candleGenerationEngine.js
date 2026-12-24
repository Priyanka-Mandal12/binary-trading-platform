import { marketState } from "../data/demoMarket.js";

const activeCandles = new Map();

export function timeframeToMilliseconds(timeframe = "1m") {
  const match = String(timeframe).match(/^(\d+)(s|m|h|d)$/i);

  if (!match) return 60000;

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  const multipliers = {
    s: 1000,
    m: 60000,
    h: 3600000,
    d: 86400000
  };

  return amount * multipliers[unit];
}

export function generateHistoricalCandles(
  symbol,
  timeframe = "1m",
  count = 100
) {
  const asset = marketState.get(symbol);

  if (!asset) {
    throw new Error("Unsupported market asset");
  }

  const interval = timeframeToMilliseconds(timeframe);
  const now = Date.now();
  const candles = [];

  let previousClose = asset.price * 0.998;

  for (let i = count - 1; i >= 0; i--) {
    const time = Math.floor((now - i * interval) / 1000);
    const variation = Math.sin(i * 1.71) * asset.price * 0.0008;
    const open = previousClose;
    const close = Math.max(0.00001, open + variation);
    const high = Math.max(open, close) + asset.price * 0.0002;
    const low = Math.max(0.00001, Math.min(open, close) - asset.price * 0.0002);

    candles.push({
      time,
      open: Number(open.toFixed(asset.precision)),
      high: Number(high.toFixed(asset.precision)),
      low: Number(low.toFixed(asset.precision)),
      close: Number(close.toFixed(asset.precision))
    });

    previousClose = close;
  }

  return candles;
}

export function updateCandle(priceUpdate, timeframe = "1m") {
  const { asset, price, timestamp } = priceUpdate;
  const interval = timeframeToMilliseconds(timeframe);
  const bucket = Math.floor(timestamp / interval) * interval;
  const key = `${asset}:${timeframe}`;
  const precision = marketState.get(asset)?.precision ?? 5;

  let candle = activeCandles.get(key);

  if (!candle || candle.bucket !== bucket) {
    candle = {
      bucket,
      time: Math.floor(bucket / 1000),
      open: price,
      high: price,
      low: price,
      close: price
    };
  } else {
    candle.high = Math.max(candle.high, price);
    candle.low = Math.min(candle.low, price);
    candle.close = price;
  }

  const formatted = {
    time: candle.time,
    open: Number(candle.open.toFixed(precision)),
    high: Number(candle.high.toFixed(precision)),
    low: Number(candle.low.toFixed(precision)),
    close: Number(candle.close.toFixed(precision))
  };

  activeCandles.set(key, candle);

  return formatted;
}
