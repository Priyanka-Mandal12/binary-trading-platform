import { randomUUID } from "node:crypto";
import { marketState } from "../data/demoMarket.js";
import { DEMO_PAYOUT_RATE } from "../data/demoMarket.js";

export const demoAccount = {
  id: "demo-user-001",
  name: "Demo Trader",
  email: "demo@example.com",
  currency: "USD",
  balance: 10000,
  initialBalance: 10000
};

export const trades = [];
export const transactions = [];

function recordTransaction(type, amount, description, tradeId = null) {
  transactions.unshift({
    id: randomUUID(),
    type,
    amount,
    description,
    tradeId,
    balance: Number(demoAccount.balance.toFixed(2)),
    timestamp: Date.now()
  });
}

export function createTrade(payload = {}) {
  const direction = String(payload.direction || payload.side || "").toUpperCase();
  const assetSymbol = String(payload.asset || "EURUSD").toUpperCase();
  const amount = Number(payload.amount ?? payload.investment);
  const duration = Number(payload.duration ?? payload.expiry ?? 60);

  if (!["BUY", "SELL"].includes(direction)) {
    throw new Error("Direction must be BUY or SELL");
  }

  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000) {
    throw new Error("Investment must be between $0.01 and $10,000");
  }

  if (!Number.isInteger(duration) || duration < 10 || duration > 86400) {
    throw new Error("Trade duration must be between 10 and 86400 seconds");
  }

  const market = marketState.get(assetSymbol);

  if (!market) {
    throw new Error("Unsupported market asset");
  }

  if (demoAccount.balance < amount) {
    throw new Error("Insufficient demo balance");
  }

  const now = Date.now();

  const trade = {
    id: randomUUID(),
    asset: assetSymbol,
    direction,
    amount,
    entryPrice: market.price,
    exitPrice: null,
    payoutRate: DEMO_PAYOUT_RATE,
    potentialPayout: Number((amount * (1 + DEMO_PAYOUT_RATE)).toFixed(2)),
    profit: null,
    status: "OPEN",
    result: null,
    openedAt: now,
    expiryTime: now + duration * 1000,
    duration,
    demo: true
  };

  demoAccount.balance = Number((demoAccount.balance - amount).toFixed(2));
  trades.unshift(trade);

  recordTransaction("TRADE_OPEN", -amount, `Opened ${direction} ${assetSymbol}`, trade.id);

  return trade;
}

export function settleExpiredTrades() {
  const now = Date.now();
  const settled = [];

  for (const trade of trades) {
    if (trade.status !== "OPEN" || trade.expiryTime > now) continue;

    const market = marketState.get(trade.asset);
    if (!market) continue;

    const exitPrice = market.price;

    let result = "DRAW";
    let payout = trade.amount;

    if (
      (trade.direction === "BUY" && exitPrice > trade.entryPrice) ||
      (trade.direction === "SELL" && exitPrice < trade.entryPrice)
    ) {
      result = "WIN";
      payout = trade.potentialPayout;
    } else if (exitPrice === trade.entryPrice) {
      result = "DRAW";
      payout = trade.amount;
    } else {
      result = "LOSS";
      payout = 0;
    }

    trade.exitPrice = exitPrice;
    trade.result = result;
    trade.status = "SETTLED";
    trade.settledAt = now;
    trade.payout = Number(payout.toFixed(2));
    trade.profit = Number((payout - trade.amount).toFixed(2));

    if (payout > 0) {
      demoAccount.balance = Number((demoAccount.balance + payout).toFixed(2));
    }

    recordTransaction(
      `TRADE_${result}`,
      payout,
      `${result}: ${trade.direction} ${trade.asset}`,
      trade.id
    );

    settled.push(trade);
  }

  return settled;
}

export function getOpenTrades() {
  return trades.filter((trade) => trade.status === "OPEN");
}

export function getTradeHistory(filters = {}) {
  let result = trades.filter((trade) => trade.status === "SETTLED");

  if (filters.asset) {
    result = result.filter((trade) => trade.asset === filters.asset);
  }

  if (filters.result) {
    result = result.filter((trade) => trade.result === filters.result);
  }

  return result;
}

export function getTradeById(id) {
  return trades.find((trade) => trade.id === id) || null;
}

export function getTradeStatistics() {
  const settled = getTradeHistory();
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
    totalProfit: Number(
      settled.reduce((sum, trade) => sum + trade.profit, 0).toFixed(2)
    ),
    currency: "USD"
  };
}

export function getAccountTransactions(filters = {}) {
  let result = transactions;

  if (filters.limit) {
    result = result.slice(0, Math.max(1, Math.min(Number(filters.limit) || 50, 200)));
  }

  return result;
}

export function updateDemoProfile(payload = {}) {
  if (typeof payload.name === "string" && payload.name.trim()) {
    demoAccount.name = payload.name.trim();
  }

  if (typeof payload.email === "string" && payload.email.trim()) {
    demoAccount.email = payload.email.trim();
  }

  return { ...demoAccount };
}

recordTransaction("DEMO_INITIAL_BALANCE", 10000, "Initial virtual demo balance");
