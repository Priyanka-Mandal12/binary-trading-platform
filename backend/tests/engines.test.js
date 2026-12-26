import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

import { ASSETS, marketState } from "../src/data/demoMarket.js";
import { calculatePlatformExposure } from "../src/engines/platformExposureEngine.js";
import {
  getMarketAssets,
  getMarketPrice,
  processMarketTick
} from "../src/engines/marketDataProcessingEngine.js";
import {
  timeframeToMilliseconds,
  generateHistoricalCandles,
  updateCandle
} from "../src/engines/candleGenerationEngine.js";

beforeEach(() => {
  for (const asset of ASSETS) {
    const state = marketState.get(asset.symbol);
    state.price = asset.price;
    state.timestamp = Date.now();
  }
});

test("platform exposure ignores settled trades", () => {
  const result = calculatePlatformExposure([
    { status: "OPEN", direction: "BUY", amount: 100 },
    { status: "CLOSED", direction: "SELL", amount: 500 }
  ]);

  assert.equal(result.buyInvestment, 100);
  assert.equal(result.sellInvestment, 0);
  assert.equal(result.openTradeCount, 1);
});

test("platform exposure calculates BUY and SELL investment and payout totals", () => {
  const result = calculatePlatformExposure([
    { status: "OPEN", direction: "BUY", amount: 100 },
    { status: "OPEN", direction: "BUY", amount: 50 },
    { status: "OPEN", direction: "SELL", amount: 40 },
    { status: "OPEN", direction: "SELL", amount: 10 }
  ]);

  assert.equal(result.buyInvestment, 150);
  assert.equal(result.sellInvestment, 50);
  assert.equal(result.buyPayout, 270);
  assert.equal(result.sellPayout, 90);
  assert.equal(result.payoutRate, 0.8);
  assert.equal(result.openTradeCount, 4);
  assert.equal(result.currency, "USD");
});

test("platform exposure calculates both outcome scenarios", () => {
  const result = calculatePlatformExposure([
    { status: "OPEN", direction: "BUY", amount: 100 },
    { status: "OPEN", direction: "SELL", amount: 50 }
  ]);

  assert.deepEqual(result.buyOutcome, {
    winningPayout: 180,
    losingInvestment: 50,
    platformNet: -130
  });

  assert.deepEqual(result.sellOutcome, {
    winningPayout: 90,
    losingInvestment: 100,
    platformNet: 10
  });
});

test("platform exposure returns zero totals when there are no trades", () => {
  const result = calculatePlatformExposure([]);

  assert.equal(result.buyInvestment, 0);
  assert.equal(result.sellInvestment, 0);
  assert.equal(result.buyPayout, 0);
  assert.equal(result.sellPayout, 0);
  assert.equal(result.openTradeCount, 0);
});

test("market asset list contains supported demo assets", () => {
  const assets = getMarketAssets();

  assert.equal(assets.length, ASSETS.length);
  assert.ok(assets.every(asset => asset.demo === true));
  assert.ok(assets.every(asset => asset.symbol && asset.name));
  assert.ok(assets.every(asset => Number.isInteger(asset.precision)));
});

test("market price lookup returns the current demo price", () => {
  const state = marketState.get("EURUSD");
  state.price = 1.12345;

  const result = getMarketPrice("EURUSD");

  assert.equal(result.asset, "EURUSD");
  assert.equal(result.price, 1.12345);
  assert.equal(result.demo, true);
  assert.equal(result.timestamp, state.timestamp);
});

test("market price lookup rejects unsupported assets", () => {
  assert.throws(
    () => getMarketPrice("UNKNOWN"),
    /Unsupported market asset/
  );
});

test("market tick produces valid demo updates for supported assets", () => {
  const updates = processMarketTick(calculatePlatformExposure([]));

  assert.equal(updates.length, ASSETS.length);

  for (const update of updates) {
    const state = marketState.get(update.asset);

    assert.ok(state);
    assert.equal(update.demo, true);
    assert.ok(Number.isFinite(update.price));
    assert.ok(update.price > 0);
    assert.ok(Number.isFinite(update.timestamp));
    assert.equal(update.price, state.price);
    assert.equal(update.timestamp, state.timestamp);
  }
});

test("market tick requires a valid exposure snapshot", () => {
  assert.throws(
    () => processMarketTick(),
    /valid platform exposure snapshot/
  );

  assert.throws(
    () => processMarketTick({ buyInvestment: 10 }),
    /valid platform exposure snapshot/
  );
});

test("market prices remain independent of different exposure snapshots", () => {
  const originalRandom = Math.random;

  try {
    Math.random = () => 0.75;

    const buyExposure = calculatePlatformExposure([
      { status: "OPEN", direction: "BUY", amount: 100 }
    ]);

    const firstUpdates = processMarketTick(buyExposure)
      .map(({ asset, price }) => ({ asset, price }));

    for (const asset of ASSETS) {
      marketState.get(asset.symbol).price = asset.price;
    }

    const sellExposure = calculatePlatformExposure([
      { status: "OPEN", direction: "SELL", amount: 9000 }
    ]);

    const secondUpdates = processMarketTick(sellExposure)
      .map(({ asset, price }) => ({ asset, price }));

    assert.deepEqual(secondUpdates, firstUpdates);
  } finally {
    Math.random = originalRandom;
  }
});

test("timeframe conversion supports seconds, minutes, hours, and days", () => {
  assert.equal(timeframeToMilliseconds("5s"), 5000);
  assert.equal(timeframeToMilliseconds("15m"), 900000);
  assert.equal(timeframeToMilliseconds("1h"), 3600000);
  assert.equal(timeframeToMilliseconds("1d"), 86400000);
  assert.equal(timeframeToMilliseconds("1m"), 60000);
});

test("invalid timeframe falls back to one minute", () => {
  assert.equal(timeframeToMilliseconds("invalid"), 60000);
  assert.equal(timeframeToMilliseconds(""), 60000);
});

test("historical candles have valid OHLC values and ascending aligned timestamps", () => {
  const candles = generateHistoricalCandles("EURUSD", "15s", 5);

  assert.equal(candles.length, 5);

  for (let index = 0; index < candles.length; index++) {
    const candle = candles[index];

    assert.ok(Number.isInteger(candle.time));
    assert.equal(candle.time % 15, 0);
    assert.ok(Number.isFinite(candle.open));
    assert.ok(Number.isFinite(candle.high));
    assert.ok(Number.isFinite(candle.low));
    assert.ok(Number.isFinite(candle.close));
    assert.ok(candle.high >= Math.max(candle.open, candle.close));
    assert.ok(candle.low <= Math.min(candle.open, candle.close));

    if (index > 0) {
      assert.ok(candle.time > candles[index - 1].time);
      assert.equal(candle.time - candles[index - 1].time, 15);
    }
  }
});

test("historical candle generation rejects unsupported assets", () => {
  assert.throws(
    () => generateHistoricalCandles("UNKNOWN", "1m", 5),
    /Unsupported market asset/
  );
});

test("candle updates aggregate prices and start a new candle in the next bucket", () => {
  const interval = 7000;
  const bucket = Math.floor(Date.now() / interval) * interval;

  const first = updateCandle(
    { asset: "EURUSD", price: 1.1, timestamp: bucket + 1000 },
    "7s"
  );

  assert.equal(first.open, 1.1);
  assert.equal(first.high, 1.1);
  assert.equal(first.low, 1.1);
  assert.equal(first.close, 1.1);

  const second = updateCandle(
    { asset: "EURUSD", price: 1.12, timestamp: bucket + 2000 },
    "7s"
  );

  assert.equal(second.open, 1.1);
  assert.equal(second.high, 1.12);
  assert.equal(second.low, 1.1);
  assert.equal(second.close, 1.12);

  const third = updateCandle(
    { asset: "EURUSD", price: 1.09, timestamp: bucket + 3000 },
    "7s"
  );

  assert.equal(third.open, 1.1);
  assert.equal(third.high, 1.12);
  assert.equal(third.low, 1.09);
  assert.equal(third.close, 1.09);

  const nextBucket = updateCandle(
    { asset: "EURUSD", price: 1.08, timestamp: bucket + interval + 1000 },
    "7s"
  );

  assert.equal(nextBucket.open, 1.08);
  assert.equal(nextBucket.high, 1.08);
  assert.equal(nextBucket.low, 1.08);
  assert.equal(nextBucket.close, 1.08);
  assert.ok(nextBucket.time > third.time);
});
