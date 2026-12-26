import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { isDemoMarketEnabled } from "../config/demoMode.js";

import { marketState, DEMO_PAYOUT_RATE } from "../data/demoMarket.js";
import TradingAccount from "../models/TradingAccount.js";
import Trade from "../models/Trade.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

const roundMoney = (value) => Number(Number(value).toFixed(2));

function serviceError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}
function requireMarketData() {
  if (!isDemoMarketEnabled()) {
    throw serviceError(
      "Verified market data is unavailable. Demo trading is temporarily disabled.",
      503
    );
  }
}

function publicTrade(trade, includeOwner = false) {
  const value = trade.toObject
    ? trade.toObject()
    : { ...trade };

  if (!includeOwner) {
    delete value.userId;
  } else if (value.userId) {
    value.userId = value.userId.toString();
  }

  delete value._id;
  return value;
}

export async function getAccountBalance(userId) {
  const account = await TradingAccount.findOne({ userId }).lean();

  if (!account) {
    throw serviceError("Demo trading account not found.", 404);
  }

  return {
    balance: roundMoney(account.balance),
    currency: account.currency,
    demo: true
  };
}

export async function getAccountProfile(userId) {
  const [user, account] = await Promise.all([
    User.findById(userId).lean(),
    TradingAccount.findOne({ userId }).lean()
  ]);

  if (!user || !account) {
    throw serviceError("Account profile not found.", 404);
  }

  return {
    id: user._id.toString(),
    name: user.fullName,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    currency: account.currency,
    balance: roundMoney(account.balance),
    initialBalance: account.initialBalance,
    demo: true
  };
}

export async function updateDemoProfile(userId, payload = {}) {
  const updates = {};

  if (typeof payload.fullName === "string" ||
      typeof payload.name === "string") {
    const fullName = String(payload.fullName ?? payload.name).trim();

    if (!fullName || fullName.length > 100) {
      throw serviceError("Name must contain between 1 and 100 characters.");
    }

    updates.fullName = fullName;
  }

  if (typeof payload.email === "string") {
    const email = payload.email.trim().toLowerCase();

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      throw serviceError("Please provide a valid email address.");
    }

    updates.email = email;
  }

  if (typeof payload.phone === "string") {
    const phone = payload.phone.trim();

    if (phone.length > 30) {
      throw serviceError("Phone number must not exceed 30 characters.");
    }

    updates.phone = phone;
  }

  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    if (!user) {
      throw serviceError("User not found.", 404);
    }

    return getAccountProfile(userId);
  } catch (error) {
    if (error.code === 11000) {
      throw serviceError("An account with this email already exists.", 409);
    }

    throw error;
  }
}

export async function createTrade(userId, payload = {}) {
  requireMarketData();
  const direction = String(
    payload.direction || payload.side || ""
  ).toUpperCase();

  const assetSymbol = String(payload.asset || "EURUSD").toUpperCase();
  const amount = Number(payload.amount ?? payload.investment);
  const duration = Number(payload.duration ?? payload.expiry ?? 60);

  if (!userId) {
    throw serviceError("Authentication required.", 401);
  }

  if (!["BUY", "SELL"].includes(direction)) {
    throw serviceError("Direction must be BUY or SELL");
  }

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 10000 ||
    Math.round(amount * 100) !== amount * 100
  ) {
    throw serviceError("Investment must be between $0.01 and $10,000 with up to two decimal places");
  }

  if (
    !Number.isInteger(duration) ||
    duration < 10 ||
    duration > 86400
  ) {
    throw serviceError("Trade duration must be between 10 and 86400 seconds");
  }

  const market = marketState.get(assetSymbol);

  if (!market || !Number.isFinite(market.price) || market.price <= 0) {
    throw serviceError("Unsupported market asset or unavailable market price");
  }

  const now = Date.now();
  const tradeId = randomUUID();
  const potentialPayout = roundMoney(amount * (1 + DEMO_PAYOUT_RATE));

  const dbSession = await mongoose.startSession();

  try {
    let createdTrade;

    await dbSession.withTransaction(async () => {
      const account = await TradingAccount.findOneAndUpdate(
        {
          userId,
          balance: { $gte: amount },
          accountType: "DEMO"
        },
        {
          $inc: { balance: -amount }
        },
        {
          returnDocument: "after",
          session: dbSession
        }
      );

      if (!account) {
        const existingAccount = await TradingAccount.exists({ userId })
          .session(dbSession);

        if (!existingAccount) {
          throw serviceError("Demo trading account not found.", 404);
        }

        throw serviceError("Insufficient demo balance.");
      }

      const [trade] = await Trade.create(
        [{
          id: tradeId,
          userId,
          asset: assetSymbol,
          direction,
          amount,
          entryPrice: market.price,
          exitPrice: null,
          payoutRate: DEMO_PAYOUT_RATE,
          potentialPayout,
          payout: null,
          profit: null,
          status: "OPEN",
          result: null,
          openedAt: now,
          expiryTime: now + duration * 1000,
          settledAt: null,
          duration,
          demo: true
        }],
        { session: dbSession }
      );

      await Transaction.create(
        [{
          id: randomUUID(),
          userId,
          tradeId,
          type: "TRADE_OPEN",
          amount: -amount,
          description: `Opened ${direction} ${assetSymbol}`,
          balance: roundMoney(account.balance),
          timestamp: now
        }],
        { session: dbSession }
      );

      createdTrade = trade;
    });

    return publicTrade(createdTrade);
  } finally {
    await dbSession.endSession();
  }
}

export async function settleExpiredTrades() {
  requireMarketData();
  const now = Date.now();

  const candidates = await Trade.find({
    status: "OPEN",
    expiryTime: { $lte: now }
  })
    .select("id")
    .sort({ expiryTime: 1 })
    .limit(500)
    .lean();

  const settled = [];

  for (const candidate of candidates) {
    const dbSession = await mongoose.startSession();

    try {
      let settledTrade = null;

      await dbSession.withTransaction(async () => {
        const currentTrade = await Trade.findOne({
          id: candidate.id,
          status: "OPEN",
          expiryTime: { $lte: now }
        }).session(dbSession);

        if (!currentTrade) return;

        const market = marketState.get(currentTrade.asset);

        if (
          !market ||
          !Number.isFinite(market.price) ||
          market.price <= 0
        ) {
          return;
        }

        const exitPrice = market.price;
        let result;
        let payout;

        if (
          (currentTrade.direction === "BUY" &&
            exitPrice > currentTrade.entryPrice) ||
          (currentTrade.direction === "SELL" &&
            exitPrice < currentTrade.entryPrice)
        ) {
          result = "WIN";
          payout = currentTrade.potentialPayout;
        } else if (exitPrice === currentTrade.entryPrice) {
          result = "DRAW";
          payout = currentTrade.amount;
        } else {
          result = "LOSS";
          payout = 0;
        }

        payout = roundMoney(payout);

        const updatedTrade = await Trade.findOneAndUpdate(
          {
            id: currentTrade.id,
            status: "OPEN"
          },
          {
            $set: {
              exitPrice,
              result,
              status: "SETTLED",
              settledAt: now,
              payout,
              profit: roundMoney(payout - currentTrade.amount)
            }
          },
          {
            returnDocument: "after",
            session: dbSession
          }
        );

        if (!updatedTrade) return;

        const account = await TradingAccount.findOneAndUpdate(
          { userId: currentTrade.userId },
          { $inc: { balance: payout } },
          { returnDocument: "after", session: dbSession }
        );

        if (!account) {
          throw serviceError(
            `Trading account missing for trade ${currentTrade.id}.`,
            500
          );
        }

        await Transaction.create(
          [{
            id: randomUUID(),
            userId: currentTrade.userId,
            tradeId: currentTrade.id,
            type: `TRADE_${result}`,
            amount: payout,
            description: `${result}: ${currentTrade.direction} ${currentTrade.asset}`,
            balance: roundMoney(account.balance),
            timestamp: now
          }],
          { session: dbSession }
        );

        settledTrade = updatedTrade;
      });

      if (settledTrade) {
        settled.push(publicTrade(settledTrade, true));
      }
    } finally {
      await dbSession.endSession();
    }
  }

  return settled;
}

export async function getOpenTrades(userId) {
  const result = await Trade.find({
    userId,
    status: "OPEN"
  })
    .sort({ openedAt: -1 })
    .lean();

  return result.map((trade) => publicTrade(trade));
}

export async function getAllOpenTrades() {
  const result = await Trade.find({
    status: "OPEN"
  }).lean();

  return result.map((trade) => publicTrade(trade, true));
}

export async function getTradeHistory(userId, filters = {}) {
  const query = {
    userId,
    status: "SETTLED"
  };

  if (filters.asset) {
    query.asset = String(filters.asset).toUpperCase();
  }

  if (filters.result) {
    query.result = String(filters.result).toUpperCase();
  }

  const limit = Math.max(
    1,
    Math.min(Number(filters.limit) || 200, 500)
  );

  const result = await Trade.find(query)
    .sort({ settledAt: -1 })
    .limit(limit)
    .lean();

  return result.map((trade) => publicTrade(trade));
}

export async function getTradeById(id, userId) {
  const trade = await Trade.findOne({ id, userId }).lean();

  return trade ? publicTrade(trade) : null;
}

export async function getTradeStatistics(userId) {
  const settled = await Trade.find({
    userId,
    status: "SETTLED"
  }).lean();

  const wins = settled.filter((trade) => trade.result === "WIN");
  const losses = settled.filter((trade) => trade.result === "LOSS");

  return {
    totalTrades: settled.length,
    wins: wins.length,
    losses: losses.length,
    draws: settled.filter((trade) => trade.result === "DRAW").length,
    winRate: settled.length
      ? Number(((wins.length / settled.length) * 100).toFixed(2))
      : 0,
    totalProfit: roundMoney(
      settled.reduce((sum, trade) => sum + trade.profit, 0)
    ),
    currency: "USD"
  };
}

export async function getAccountTransactions(userId, filters = {}) {
  const limit = Math.max(
    1,
    Math.min(Number(filters.limit) || 50, 200)
  );

  return Transaction.find({ userId })
    .sort({ timestamp: -1 })
    .limit(limit)
    .select("-_id -userId")
    .lean();
}

export async function getPlatformExposureTrades() {
  return getAllOpenTrades();
}
