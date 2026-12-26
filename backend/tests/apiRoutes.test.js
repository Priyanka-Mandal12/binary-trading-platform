import test, {
  before,
  after,
  beforeEach,
  afterEach
} from "node:test";

import assert from "node:assert/strict";
import express from "express";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

import apiRoutes from "../src/routes/apiRoutes.js";
import { ASSETS, marketState } from "../src/data/demoMarket.js";

import {
  connectTestDatabase,
  disconnectTestDatabase,
  createTestAccount,
  cleanupTestAccount
} from "./testDatabase.js";

const app = express();
const server = createServer(app);
const emittedEvents = [];
const createdUserIds = [];

const ioMock = {
  to(room) {
    return {
      emit(event, payload) {
        emittedEvents.push({ room, event, payload });
      }
    };
  },

  emit(event, payload) {
    emittedEvents.push({ room: null, event, payload });
  }
};

app.use(express.json());
app.set("io", ioMock);
app.use("/api", apiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

let baseUrl;
let account;

before(async () => {
  await connectTestDatabase();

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

  await disconnectTestDatabase();
});

beforeEach(async () => {
  emittedEvents.length = 0;

  for (const asset of ASSETS) {
    const state = marketState.get(asset.symbol);
    state.price = asset.price;
    state.timestamp = Date.now();
  }

  account = await createTestAccount();
});

afterEach(async () => {
  if (account?.user?.id) {
    await cleanupTestAccount(account.user.id);
  }

  account = null;

  for (const userId of createdUserIds.splice(0)) {
    await cleanupTestAccount(userId);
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

  return {
    status: response.status,
    body
  };
}

function authenticatedHeaders(testAccount = account) {
  return {
    Authorization: testAccount.authorization
  };
}

function registrationPayload() {
  return {
    fullName: "API Test User",
    email: `api-${randomUUID()}@example.test`,
    password: "StrongPass123",
    phone: "1234567890"
  };
}

async function register(payload = registrationPayload()) {
  const result = await request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  if (result.status === 201 && result.body.user?.id) {
    createdUserIds.push(result.body.user.id);
  }

  return result;
}

// Authentication

test("registration validates required fields and password length", async () => {
  const missing = await request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Demo User" })
  });

  assert.equal(missing.status, 400);
  assert.match(missing.body.message, /required/i);

  const shortPassword = await register({
    fullName: "Demo User",
    email: `short-${randomUUID()}@example.test`,
    password: "short"
  });

  assert.equal(shortPassword.status, 400);
  assert.match(shortPassword.body.message, /8 and 128/);
});

test("registration creates a user without exposing password data or issuing a session", async () => {
  const payload = registrationPayload();
  const result = await register({
    ...payload,
    email: payload.email.toUpperCase()
  });

  assert.equal(result.status, 201);
  assert.equal(result.body.user.fullName, payload.fullName);
  assert.equal(result.body.user.name, payload.fullName);
  assert.equal(result.body.user.email, payload.email);
  assert.equal(result.body.user.phone, payload.phone);
  assert.equal(result.body.user.demo, true);

  assert.equal("token" in result.body, false);
  assert.equal("passwordHash" in result.body.user, false);
  assert.equal("salt" in result.body.user, false);
});

test("registration rejects duplicate email addresses", async () => {
  const payload = registrationPayload();

  const first = await register(payload);
  const duplicate = await register(payload);

  assert.equal(first.status, 201);
  assert.equal(duplicate.status, 409);
  assert.match(duplicate.body.message, /already exists/i);
});

test("login rejects unknown users and incorrect passwords", async () => {
  const unknown = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: `unknown-${randomUUID()}@example.test`,
      password: "StrongPass123"
    })
  });

  assert.equal(unknown.status, 401);

  const payload = registrationPayload();
  await register(payload);

  const incorrect = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: payload.email,
      password: "WrongPassword123"
    })
  });

  assert.equal(incorrect.status, 401);
  assert.equal(unknown.body.message, incorrect.body.message);
});

test("login creates a valid session that can be checked and revoked", async () => {
  const payload = registrationPayload();
  const registered = await register(payload);

  const login = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: payload.email.toUpperCase(),
      password: payload.password
    })
  });

  assert.equal(login.status, 200);
  assert.match(login.body.token, /^[a-f0-9]{64}$/);
  assert.equal(login.body.user.email, payload.email);
  assert.equal(login.body.user.id, registered.body.user.id);

  const unauthorized = await request("/api/auth/me");
  assert.equal(unauthorized.status, 401);

  const profile = await request("/api/auth/me", {
    headers: {
      Authorization: `Bearer ${login.body.token}`
    }
  });

  assert.equal(profile.status, 200);
  assert.equal(profile.body.authenticated, true);
  assert.equal(profile.body.user.id, login.body.user.id);

  const logout = await request("/api/auth/logout", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${login.body.token}`
    }
  });

  assert.equal(logout.status, 200);

  const revoked = await request("/api/auth/me", {
    headers: {
      Authorization: `Bearer ${login.body.token}`
    }
  });

  assert.equal(revoked.status, 401);
});

// Private account and trading routes require authentication.

test("private account and trading endpoints reject unauthenticated requests", async () => {
  const endpoints = [
    ["/api/account/balance", "GET"],
    ["/api/account/profile", "GET"],
    ["/api/account/transactions", "GET"],
    ["/api/trades/open", "GET"],
    ["/api/trades/history", "GET"],
    ["/api/trades/statistics", "GET"],
    ["/api/trades", "POST"]
  ];

  for (const [path, method] of endpoints) {
    const result = await request(path, {
      method,
      ...(method === "POST"
        ? { body: JSON.stringify({ direction: "BUY", amount: 100, duration: 60 }) }
        : {})
    });

    assert.equal(result.status, 401, `${method} ${path} must require authentication`);
  }
});

test("account balance endpoint returns the authenticated user's virtual balance", async () => {
  const result = await request("/api/account/balance", {
    headers: authenticatedHeaders()
  });

  assert.equal(result.status, 200);
  assert.equal(result.body.balance, 10000);
  assert.equal(result.body.currency, "USD");
  assert.equal(result.body.demo, true);
});

test("account profile and transactions endpoints respond successfully", async () => {
  const profile = await request("/api/account/profile", {
    headers: authenticatedHeaders()
  });

  assert.equal(profile.status, 200);
  assert.equal(profile.body.profile.demo, true);

  const accountTransactions = await request("/api/account/transactions", {
    headers: authenticatedHeaders()
  });

  assert.equal(accountTransactions.status, 200);
  assert.ok(Array.isArray(accountTransactions.body.transactions));
  assert.equal(accountTransactions.body.currency, "USD");
});

// Public market data

test("market assets endpoint returns supported demo assets", async () => {
  const result = await request("/api/market/assets");

  assert.equal(result.status, 200);
  assert.equal(result.body.demo, true);
  assert.equal(result.body.assets.length, ASSETS.length);
  assert.ok(result.body.assets.every(asset => asset.demo === true));
});

test("market price endpoint returns a simulated price and rejects unknown assets", async () => {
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

// Private trading routes

test("trade creation validates input and emits no events on failure", async () => {
  const result = await request("/api/trades", {
    method: "POST",
    headers: authenticatedHeaders(),
    body: JSON.stringify({
      asset: "EURUSD",
      direction: "HOLD",
      amount: 100,
      duration: 60
    })
  });

  assert.equal(result.status, 400);
  assert.equal(emittedEvents.length, 0);

  const balance = await request("/api/account/balance", {
    headers: authenticatedHeaders()
  });

  assert.equal(balance.body.balance, 10000);
});

test("trade creation returns the trade and emits owner-specific events", async () => {
  const result = await request("/api/trades", {
    method: "POST",
    headers: authenticatedHeaders(),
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

  const balance = await request("/api/account/balance", {
    headers: authenticatedHeaders()
  });

  assert.equal(balance.body.balance, 9900);

  const expectedRoom = `user:${account.user.id}`;

  assert.ok(emittedEvents.some(item =>
    item.room === expectedRoom && item.event === "trade:update"
  ));

  assert.ok(emittedEvents.some(item =>
    item.room === expectedRoom && item.event === "account:balance"
  ));

  assert.ok(emittedEvents.some(item =>
    item.room === null && item.event === "exposure:update"
  ));
});

test("open trades and trade history endpoints return the correct trade states", async () => {
  await request("/api/trades", {
    method: "POST",
    headers: authenticatedHeaders(),
    body: JSON.stringify({
      asset: "EURUSD",
      direction: "BUY",
      amount: 100,
      duration: 60
    })
  });

  const open = await request("/api/trades/open", {
    headers: authenticatedHeaders()
  });

  const history = await request("/api/trades/history", {
    headers: authenticatedHeaders()
  });

  assert.equal(open.status, 200);
  assert.equal(open.body.trades.length, 1);
  assert.equal(open.body.trades[0].status, "OPEN");

  assert.equal(history.status, 200);
  assert.equal(history.body.trades.length, 0);
});

test("users cannot access another user's account or trades", async () => {
  const otherAccount = await createTestAccount();

  try {
    const created = await request("/api/trades", {
      method: "POST",
      headers: authenticatedHeaders(),
      body: JSON.stringify({
        asset: "EURUSD",
        direction: "BUY",
        amount: 100,
        duration: 60
      })
    });

    assert.equal(created.status, 201);

    const otherHeaders = authenticatedHeaders(otherAccount);

    const otherBalance = await request("/api/account/balance", {
      headers: otherHeaders
    });

    assert.equal(otherBalance.status, 200);
    assert.equal(otherBalance.body.balance, 10000);

    const otherOpen = await request("/api/trades/open", {
      headers: otherHeaders
    });

    assert.equal(otherOpen.status, 200);
    assert.equal(otherOpen.body.trades.length, 0);

    const otherDetail = await request(
      `/api/trades/${created.body.trade.id}`,
      { headers: otherHeaders }
    );

    assert.equal(otherDetail.status, 404);
    assert.match(otherDetail.body.message, /Trade not found/);
  } finally {
    await cleanupTestAccount(otherAccount.user.id);
  }
});

test("trade detail endpoint returns an owned trade or a 404", async () => {
  const created = await request("/api/trades", {
    method: "POST",
    headers: authenticatedHeaders(),
    body: JSON.stringify({
      asset: "EURUSD",
      direction: "BUY",
      amount: 100,
      duration: 60
    })
  });

  const id = created.body.trade.id;

  const found = await request(`/api/trades/${id}`, {
    headers: authenticatedHeaders()
  });

  assert.equal(found.status, 200);
  assert.equal(found.body.trade.id, id);

  const missing = await request("/api/trades/not-a-real-trade", {
    headers: authenticatedHeaders()
  });

  assert.equal(missing.status, 404);
  assert.match(missing.body.message, /Trade not found/);
});

test("trade statistics endpoint returns the authenticated user's statistics", async () => {
  const result = await request("/api/trades/statistics", {
    headers: authenticatedHeaders()
  });

  assert.equal(result.status, 200);
  assert.equal(typeof result.body, "object");
  assert.equal(result.body.totalTrades, 0);
  assert.equal(result.body.wins, 0);
  assert.equal(result.body.losses, 0);
});

test("exposure endpoint returns aggregate platform exposure", async () => {
  const result = await request("/api/exposure");

  assert.equal(result.status, 200);
  assert.equal(result.body.exposure.buyInvestment, 0);
  assert.equal(result.body.exposure.sellInvestment, 0);
  assert.equal(result.body.exposure.openTradeCount, 0);
});

// General routing

test("unknown API endpoints return 404", async () => {
  const result = await request("/api/not-a-real-endpoint");

  assert.equal(result.status, 404);
  assert.match(result.body.message, /Endpoint not found/);
});

