import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { createServer } from "node:http";

import apiRoutes from "../src/routes/apiRoutes.js";
import { ASSETS, marketState } from "../src/data/demoMarket.js";
import {
  demoAccount,
  trades,
  transactions
} from "../src/services/demoTradingService.js";

const app = express();
const server = createServer(app);
const emittedEvents = [];

app.use(express.json());
app.set("io", {
  emit: (event, payload) => emittedEvents.push({ event, payload })
});
app.use("/api", apiRoutes);
app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

let baseUrl;

before(async () => {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
});

beforeEach(() => {
  demoAccount.balance = 10000;
  trades.length = 0;
  transactions.length = 0;
  emittedEvents.length = 0;

  for (const asset of ASSETS) {
    const state = marketState.get(asset.symbol);
    state.price = asset.price;
    state.timestamp = Date.now();
  }
});

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  const body = await response.json();
  return { status: response.status, body };
}

test("demo registration validates required fields", async () => {
  const result = await request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Demo User" })
  });

  assert.equal(result.status, 400);
  assert.match(result.body.message, /required/);
});

test("demo registration returns a demo session and user", async () => {
  const result = await request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Demo User",
      email: "demo@example.com"
    })
  });

  assert.equal(result.status, 201);
  assert.equal(result.body.token, "demo-session");
  assert.equal(result.body.user.name, "Demo User");
  assert.equal(result.body.user.email, "demo@example.com");
  assert.equal(result.body.user.demo, true);
});

test("demo login and logout endpoints respond successfully", async () => {
  const login = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({})
  });

  assert.equal(login.status, 200);
  assert.equal(login.body.token, "demo-session");
  assert.equal(login.body.user.demo, true);

  const logout = await request("/api/auth/logout", {
    method: "POST",
    body: JSON.stringify({})
  });

  assert.equal(logout.status, 200);
  assert.match(logout.body.message, /Demo logout successful/);
});

test("demo authentication profile endpoint identifies the demo session", async () => {
  const result = await request("/api/auth/me");

  assert.equal(result.status, 200);
  assert.equal(result.body.authenticated, true);
  assert.equal(result.body.user.demo, true);
});

test("password reset endpoints clearly remain demo-only", async () => {
  const forgot = await request("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email: "demo@example.com" })
  });

  assert.equal(forgot.status, 200);
  assert.match(forgot.body.message, /No email is sent/);

  const reset = await request("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({})
  });

  assert.equal(reset.status, 200);
  assert.match(reset.body.message, /No real password is stored/);
});

test("account balance endpoint returns the virtual demo balance", async () => {
  const result = await request("/api/account/balance");

  assert.equal(result.status, 200);
  assert.equal(result.body.balance, 10000);
  assert.equal(result.body.currency, "USD");
  assert.equal(result.body.demo, true);
});

test("account profile and transactions endpoints respond successfully", async () => {
  const profile = await request("/api/account/profile");

  assert.equal(profile.status, 200);
  assert.equal(profile.body.profile.demo, true);

  const accountTransactions = await request("/api/account/transactions");

  assert.equal(accountTransactions.status, 200);
  assert.ok(Array.isArray(accountTransactions.body.transactions));
  assert.equal(accountTransactions.body.currency, "USD");
});

test("market assets endpoint returns supported demo assets", async () => {
  const result = await request("/api/market/assets");

  assert.equal(result.status, 200);
  assert.equal(result.body.demo, true);
  assert.equal(result.body.assets.length, ASSETS.length);
  assert.ok(result.body.assets.every(asset => asset.demo === true));
});

test("market price endpoint returns a price and rejects unknown assets", async () => {
  const valid = await request("/api/market/price?asset=EURUSD");

  assert.equal(valid.status, 200);
  assert.equal(valid.body.asset, "EURUSD");
  assert.ok(Number.isFinite(valid.body.price));
  assert.equal(valid.body.demo, true);

  const invalid = await request("/api/market/price?asset=UNKNOWN");

  assert.equal(invalid.status, 404);
  assert.match(invalid.body.message, /Unsupported market asset/);
});

test("market status explicitly identifies simulated demo data", async () => {
  const result = await request("/api/market/status");

  assert.equal(result.status, 200);
  assert.equal(result.body.status, "OPEN");
  assert.equal(result.body.mode, "DEMO");
  assert.equal(result.body.provider, "SIMULATED");
  assert.match(result.body.message, /Not live financial data/);
});

test("market candles endpoint returns aligned demo candles", async () => {
  const result = await request("/api/market/candles?asset=EURUSD&timeframe=15s");

  assert.equal(result.status, 200);
  assert.equal(result.body.asset, "EURUSD");
  assert.equal(result.body.timeframe, "15s");
  assert.equal(result.body.demo, true);
  assert.equal(result.body.candles.length, 100);

  for (const candle of result.body.candles) {
    assert.equal(candle.time % 15, 0);
    assert.ok(candle.high >= Math.max(candle.open, candle.close));
    assert.ok(candle.low <= Math.min(candle.open, candle.close));
  }
});

test("market candles endpoint filters by requested time range", async () => {
  const initial = await request("/api/market/candles?asset=EURUSD&timeframe=1m");
  const candles = initial.body.candles;
  const selected = candles[candles.length - 1];

  const filtered = await request(
    `/api/market/candles?asset=EURUSD&timeframe=1m&from=${selected.time}&to=${selected.time}`
  );

  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.candles.length, 1);
  assert.equal(filtered.body.candles[0].time, selected.time);
});

test("market candles endpoint rejects unsupported assets", async () => {
  const result = await request("/api/market/candles?asset=UNKNOWN");

  assert.equal(result.status, 400);
  assert.match(result.body.message, /Unsupported market asset/);
});

test("trade creation validates input and emits no events on failure", async () => {
  const result = await request("/api/trades", {
    method: "POST",
    body: JSON.stringify({
      asset: "EURUSD",
      direction: "HOLD",
      amount: 100,
      duration: 60
    })
  });

  assert.equal(result.status, 400);
  assert.equal(trades.length, 0);
  assert.equal(emittedEvents.length, 0);
});

test("trade creation returns the trade and emits balance and trade events", async () => {
  const result = await request("/api/trades", {
    method: "POST",
    body: JSON.stringify({
      asset: "EURUSD",
      direction: "BUY",
      amount: 100,
      duration: 60
    })
  });

  assert.equal(result.status, 201);
  assert.equal(result.body.trade.direction, "BUY");
  assert.equal(result.body.trade.amount, 100);
  assert.equal(result.body.trade.status, "OPEN");
  assert.equal(demoAccount.balance, 9900);

  assert.ok(emittedEvents.some(item => item.event === "trade:update"));
  assert.ok(emittedEvents.some(item => item.event === "account:balance"));
});

test("open trades and trade history endpoints return the correct trade states", async () => {
  await request("/api/trades", {
    method: "POST",
    body: JSON.stringify({
      asset: "EURUSD",
      direction: "BUY",
      amount: 100,
      duration: 60
    })
  });

  const open = await request("/api/trades/open");
  const history = await request("/api/trades/history");

  assert.equal(open.status, 200);
  assert.equal(open.body.trades.length, 1);
  assert.equal(open.body.trades[0].status, "OPEN");

  assert.equal(history.status, 200);
  assert.equal(history.body.trades.length, 0);
});

test("trade detail endpoint returns a trade or a 404", async () => {
  const created = await request("/api/trades", {
    method: "POST",
    body: JSON.stringify({
      asset: "EURUSD",
      direction: "BUY",
      amount: 100,
      duration: 60
    })
  });

  const id = created.body.trade.id;
  const found = await request(`/api/trades/${id}`);

  assert.equal(found.status, 200);
  assert.equal(found.body.trade.id, id);

  const missing = await request("/api/trades/not-a-real-trade");

  assert.equal(missing.status, 404);
  assert.match(missing.body.message, /Trade not found/);
});

test("trade statistics endpoint returns a JSON response", async () => {
  const result = await request("/api/trades/statistics");

  assert.equal(result.status, 200);
  assert.ok(result.body !== null);
  assert.equal(typeof result.body, "object");
});

test("exposure endpoint returns the current platform exposure", async () => {
  const result = await request("/api/exposure");

  assert.equal(result.status, 200);
  assert.equal(result.body.exposure.buyInvestment, 0);
  assert.equal(result.body.exposure.sellInvestment, 0);
  assert.equal(result.body.exposure.openTradeCount, 0);
});

test("unknown API endpoints return 404", async () => {
  const result = await request("/api/not-a-real-endpoint");

  assert.equal(result.status, 404);
  assert.match(result.body.message, /Endpoint not found/);
});

