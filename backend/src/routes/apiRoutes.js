import { Router } from "express";
import { randomUUID } from "node:crypto";

import {
  demoAccount,
  createTrade,
  getOpenTrades,
  getTradeHistory,
  getTradeById,
  getTradeStatistics,
  getAccountTransactions,
  updateDemoProfile
} from "../services/demoTradingService.js";

import {
  getMarketAssets,
  getMarketPrice
} from "../engines/marketDataProcessingEngine.js";

import {
  generateHistoricalCandles
} from "../engines/candleGenerationEngine.js";

import {
  calculatePlatformExposure
} from "../engines/platformExposureEngine.js";

import { trades } from "../services/demoTradingService.js";

const router = Router();

const demoUser = () => ({
  id: demoAccount.id,
  name: demoAccount.name,
  email: demoAccount.email,
  currency: demoAccount.currency,
  demo: true
});

// Demo authentication
router.post("/auth/register", (req, res) => {
  const { name, email } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({ message: "Name and email are required" });
  }

  return res.status(201).json({
    message: "Demo registration successful",
    token: "demo-session",
    user: { ...demoUser(), name, email }
  });
});

router.post("/auth/login", (req, res) => {
  return res.json({
    message: "Demo login successful",
    token: "demo-session",
    user: demoUser()
  });
});

router.post("/auth/logout", (req, res) => {
  res.json({ message: "Demo logout successful" });
});

router.get("/auth/me", (req, res) => {
  res.json({ user: demoUser(), authenticated: true });
});

router.post("/auth/forgot-password", (req, res) => {
  res.json({
    message: "Demo password reset request accepted. No email is sent."
  });
});

router.post("/auth/reset-password", (req, res) => {
  res.json({
    message: "Demo password reset accepted. No real password is stored."
  });
});

// Account
router.get("/account/balance", (req, res) => {
  res.json({
    balance: demoAccount.balance,
    currency: demoAccount.currency,
    demo: true
  });
});

router.get("/account/profile", (req, res) => {
  res.json({ profile: demoUser() });
});

router.put("/account/profile", (req, res) => {
  res.json({ profile: updateDemoProfile(req.body) });
});

router.get("/account/transactions", (req, res) => {
  res.json({
    transactions: getAccountTransactions(req.query),
    currency: demoAccount.currency
  });
});

// Market
router.get("/market/assets", (req, res) => {
  res.json({ assets: getMarketAssets(), demo: true });
});

router.get("/market/price", (req, res) => {
  try {
    const symbol = String(req.query.asset || "EURUSD").toUpperCase();
    res.json(getMarketPrice(symbol));
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

router.get("/market/status", (req, res) => {
  res.json({
    status: "OPEN",
    mode: "DEMO",
    provider: "SIMULATED",
    message: "Simulated demonstration market. Not live financial data."
  });
});

router.get("/market/candles", (req, res) => {
  try {
    const asset = String(req.query.asset || "EURUSD").toUpperCase();
    const timeframe = String(req.query.timeframe || "1m");
    const candles = generateHistoricalCandles(asset, timeframe, 100);

    const from = Number(req.query.from);
    const to = Number(req.query.to);

    const filtered = candles.filter((candle) =>
      (!Number.isFinite(from) || candle.time >= from) &&
      (!Number.isFinite(to) || candle.time <= to)
    );

    res.json({
      asset,
      timeframe,
      candles: filtered,
      demo: true
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Trades
router.post("/trades", (req, res) => {
  try {
    const trade = createTrade(req.body);
    req.app.get("io").emit("trade:update", { trade });
    req.app.get("io").emit("account:balance", {
      balance: demoAccount.balance,
      currency: demoAccount.currency
    });

    res.status(201).json({ trade });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get("/trades/open", (req, res) => {
  res.json({ trades: getOpenTrades() });
});

router.get("/trades/history", (req, res) => {
  res.json({ trades: getTradeHistory(req.query) });
});

router.get("/trades/statistics", (req, res) => {
  res.json(getTradeStatistics());
});

router.get("/trades/:id", (req, res) => {
  const trade = getTradeById(req.params.id);

  if (!trade) {
    return res.status(404).json({ message: "Trade not found" });
  }

  return res.json({ trade });
});

// Platform exposure
router.get("/exposure", (req, res) => {
  res.json({
    exposure: calculatePlatformExposure(trades)
  });
});

export default router;
