import { Router } from "express";
import { isDemoMarketEnabled } from "../config/demoMode.js";

import {
  registerUser,
  loginUser,
  getUserFromAuthorizationHeader,
  revokeSession
} from "../services/authService.js";

import {
  getAccountBalance,
  getAccountProfile,
  updateDemoProfile,
  createTrade,
  getOpenTrades,
  getTradeHistory,
  getTradeById,
  getTradeStatistics,
  getAccountTransactions,
  getPlatformExposureTrades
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

const router = Router();

const requireAuth = async (req, res, next) => {
  try {
    const user = await getUserFromAuthorizationHeader(
      req.get("authorization")
    );

    if (!user) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

// Authentication
router.post("/auth/register", async (req, res) => {
  try {
    const user = await registerUser(req.body || {});

    return res.status(201).json({
      message: "Registration successful. You can now log in.",
      user
    });
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.status ? error.message : "Registration failed."
    });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const result = await loginUser(req.body || {});

    return res.json({
      message: "Login successful.",
      ...result
    });
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.status ? error.message : "Login failed."
    });
  }
});

router.post("/auth/logout", requireAuth, async (req, res) => {
  try {
    await revokeSession(req.get("authorization"));
    return res.json({ message: "Logout successful." });
  } catch (error) {
    return res.status(500).json({
      message: "Logout failed."
    });
  }
});

router.get("/auth/me", requireAuth, (req, res) => {
  return res.json({
    user: req.user,
    authenticated: true
  });
});

router.post("/auth/forgot-password", (req, res) => {
  return res.status(503).json({
    message: "Password recovery is unavailable until an email service is configured."
  });
});

router.post("/auth/reset-password", (req, res) => {
  return res.status(503).json({
    message: "Password reset is unavailable until an email service is configured."
  });
});

// Private account endpoints
router.get("/account/balance", requireAuth, async (req, res) => {
  try {
    const account = await getAccountBalance(req.user.id);
    return res.json(account);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.status ? error.message : "Unable to load account balance."
    });
  }
});

router.get("/account/profile", requireAuth, async (req, res) => {
  try {
    const profile = await getAccountProfile(req.user.id);
    return res.json({ profile });
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.status ? error.message : "Unable to load account profile."
    });
  }
});

router.put("/account/profile", requireAuth, async (req, res) => {
  try {
    const profile = await updateDemoProfile(req.user.id, req.body || {});
    return res.json({ profile });
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.status ? error.message : "Unable to update account profile."
    });
  }
});

router.get("/account/transactions", requireAuth, async (req, res) => {
  try {
    const transactions = await getAccountTransactions(
      req.user.id,
      req.query
    );

    return res.json({
      transactions,
      currency: "USD"
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load account transactions."
    });
  }
});

// Public market data
const isMarketSimulationEnabled = isDemoMarketEnabled;

router.get("/market/assets", (req, res) => {
  return res.json({
    assets: getMarketAssets(),
    demo: true
  });
});

router.get("/market/price", (req, res) => {
  if (!isMarketSimulationEnabled()) {
    return res.status(503).json({
      message: "Verified market data is unavailable.",
      provider: "NOT_CONFIGURED"
    });
  }

  try {
    const symbol = String(req.query.asset || "EURUSD").toUpperCase();
    return res.json(getMarketPrice(symbol));
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

router.get("/market/status", (req, res) => {
  const simulationEnabled = isMarketSimulationEnabled();

  return res.json({
    status: simulationEnabled ? "OPEN" : "UNAVAILABLE",
    mode: "DEMO",
    provider: simulationEnabled ? "SIMULATED" : "NOT_CONFIGURED",
    message: simulationEnabled
      ? "Development simulation. Not live financial data."
      : "Verified market data provider is not configured. Trading is unavailable."
  });
});

router.get("/market/candles", (req, res) => {
  if (!isMarketSimulationEnabled()) {
    return res.status(503).json({
      message: "Verified historical market data is unavailable.",
      provider: "NOT_CONFIGURED"
    });
  }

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

    return res.json({
      asset,
      timeframe,
      candles: filtered,
      demo: true
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});
// Private trading endpoints
router.post("/trades", requireAuth, async (req, res) => {
  try {
    const trade = await createTrade(req.user.id, req.body || {});
    const account = await getAccountBalance(req.user.id);
    const io = req.app.get("io");

    if (io) {
      io.to(`user:${req.user.id}`).emit("trade:update", { trade });
      io.to(`user:${req.user.id}`).emit("account:balance", account);

      const openTrades = await getPlatformExposureTrades();

      io.emit("exposure:update", {
        exposure: calculatePlatformExposure(openTrades),
        timestamp: Date.now()
      });
    }

    return res.status(201).json({ trade });
  } catch (error) {
    return res.status(error.status || 400).json({
      message: error.message || "Unable to create trade."
    });
  }
});

router.get("/trades/open", requireAuth, async (req, res) => {
  try {
    const trades = await getOpenTrades(req.user.id);
    return res.json({ trades });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load open trades."
    });
  }
});

router.get("/trades/history", requireAuth, async (req, res) => {
  try {
    const trades = await getTradeHistory(req.user.id, req.query);
    return res.json({ trades });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load trade history."
    });
  }
});

router.get("/trades/statistics", requireAuth, async (req, res) => {
  try {
    return res.json(await getTradeStatistics(req.user.id));
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load trade statistics."
    });
  }
});

router.get("/trades/:id", requireAuth, async (req, res) => {
  try {
    const trade = await getTradeById(req.params.id, req.user.id);

    if (!trade) {
      return res.status(404).json({ message: "Trade not found." });
    }

    return res.json({ trade });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load trade."
    });
  }
});

// Public platform-wide exposure (aggregate only)
router.get("/exposure", async (req, res) => {
  try {
    const openTrades = await getPlatformExposureTrades();

    return res.json({
      exposure: calculatePlatformExposure(openTrades)
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to calculate platform exposure."
    });
  }
});

export default router;
