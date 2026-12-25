import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

import {
  demoAccount,
  trades,
  transactions,
  createTrade,
  settleExpiredTrades
} from "../src/services/demoTradingService.js";
import { marketState } from "../src/data/demoMarket.js";

const INITIAL_BALANCE = 10000;
const ENTRY_PRICE = 1.1;

beforeEach(() => {
  demoAccount.balance = INITIAL_BALANCE;
  trades.length = 0;
  transactions.length = 0;
  marketState.get("EURUSD").price = ENTRY_PRICE;
});

function settleTrade(direction, exitPrice, amount = 100) {
  const trade = createTrade({
    asset: "EURUSD",
    direction,
    amount,
    duration: 10
  });

  trade.expiryTime = Date.now() - 1;
  marketState.get("EURUSD").price = exitPrice;

  const settled = settleExpiredTrades();
  assert.equal(settled.length, 1);
  return trade;
}

test("BUY win credits the 80% payout", () => {
  const trade = settleTrade("BUY", 1.2);
  assert.equal(trade.result, "WIN");
  assert.equal(trade.payout, 180);
  assert.equal(trade.profit, 80);
  assert.equal(demoAccount.balance, 10080);
});

test("BUY loss deducts the investment", () => {
  const trade = settleTrade("BUY", 1.0);
  assert.equal(trade.result, "LOSS");
  assert.equal(trade.payout, 0);
  assert.equal(trade.profit, -100);
  assert.equal(demoAccount.balance, 9900);
});

test("SELL win credits the 80% payout", () => {
  const trade = settleTrade("SELL", 1.0);
  assert.equal(trade.result, "WIN");
  assert.equal(trade.payout, 180);
  assert.equal(trade.profit, 80);
  assert.equal(demoAccount.balance, 10080);
});

test("SELL loss deducts the investment", () => {
  const trade = settleTrade("SELL", 1.2);
  assert.equal(trade.result, "LOSS");
  assert.equal(trade.payout, 0);
  assert.equal(trade.profit, -100);
  assert.equal(demoAccount.balance, 9900);
});

test("DRAW returns the original investment", () => {
  const trade = settleTrade("BUY", ENTRY_PRICE);
  assert.equal(trade.result, "DRAW");
  assert.equal(trade.payout, 100);
  assert.equal(trade.profit, 0);
  assert.equal(demoAccount.balance, INITIAL_BALANCE);
});

test("a settled trade cannot be settled or paid twice", () => {
  const trade = settleTrade("BUY", 1.2);
  const balanceAfterSettlement = demoAccount.balance;

  assert.deepEqual(settleExpiredTrades(), []);
  assert.equal(demoAccount.balance, balanceAfterSettlement);
  assert.equal(trades.filter(item => item.id === trade.id).length, 1);
  assert.equal(transactions.length, 2);
});

test("opening a trade deducts investment and records a transaction", () => {
  const trade = createTrade({
    asset: "EURUSD",
    direction: "BUY",
    amount: 100,
    duration: 60
  });

  assert.equal(trade.status, "OPEN");
  assert.equal(demoAccount.balance, 9900);
  assert.equal(transactions.length, 1);
  assert.equal(transactions[0].type, "TRADE_OPEN");
  assert.equal(transactions[0].tradeId, trade.id);
});

test("invalid trade direction is rejected without changing balance", () => {
  assert.throws(
    () => createTrade({ direction: "HOLD", amount: 100 }),
    /Direction must be BUY or SELL/
  );
  assert.equal(demoAccount.balance, INITIAL_BALANCE);
  assert.equal(trades.length, 0);
});

test("invalid investment amounts are rejected", () => {
  for (const amount of [0, -1, NaN, Infinity, 10000.01]) {
    assert.throws(
      () => createTrade({ direction: "BUY", amount }),
      /Investment must be between/
    );
  }

  assert.equal(demoAccount.balance, INITIAL_BALANCE);
  assert.equal(trades.length, 0);
});

test("invalid trade durations are rejected", () => {
  for (const duration of [0, 9, 10.5, 86401, NaN]) {
    assert.throws(
      () => createTrade({ direction: "BUY", amount: 100, duration }),
      /Trade duration must be between/
    );
  }

  assert.equal(demoAccount.balance, INITIAL_BALANCE);
  assert.equal(trades.length, 0);
});

test("investment exceeding available demo balance is rejected", () => {
  demoAccount.balance = 9999;

  assert.throws(
    () => createTrade({ direction: "BUY", amount: 10000, duration: 60 }),
    /Insufficient demo balance/
  );

  assert.equal(demoAccount.balance, 9999);
  assert.equal(trades.length, 0);
});

