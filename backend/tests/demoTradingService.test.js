import test, {
  before,
  after,
  beforeEach,
  afterEach
} from "node:test";

import assert from "node:assert/strict";

import {
  connectTestDatabase,
  disconnectTestDatabase,
  createTestAccount,
  cleanupTestAccount
} from "./testDatabase.js";

import {
  createTrade,
  settleExpiredTrades,
  getAccountBalance,
  getOpenTrades,
  getTradeById
} from "../src/services/demoTradingService.js";

import TradingAccount from "../src/models/TradingAccount.js";
import Trade from "../src/models/Trade.js";
import Transaction from "../src/models/Transaction.js";
import { marketState } from "../src/data/demoMarket.js";

let account;

before(async () => {
  await connectTestDatabase();
});

after(async () => {
  await disconnectTestDatabase();
});

beforeEach(async () => {
  marketState.get("EURUSD").price = 1.1;
  account = await createTestAccount();
});

afterEach(async () => {
  if (account?.user?.id) {
    await cleanupTestAccount(account.user.id);
  }
  account = null;
});

async function readBalance(userId) {
  const tradingAccount = await TradingAccount.findOne({ userId }).lean();
  assert.ok(tradingAccount);
  return tradingAccount.balance;
}

async function createExpiredTrade(direction, exitPrice, amount = 100) {
  const trade = await createTrade(account.user.id, {
    direction,
    asset: "EURUSD",
    amount,
    duration: 60
  });

  await Trade.updateOne(
    { id: trade.id, userId: account.user.id },
    { $set: { expiryTime: Date.now() - 1000 } }
  );

  marketState.get("EURUSD").price = exitPrice;

  const settled = await settleExpiredTrades();
  return settled.find((item) => item.id === trade.id);
}

test("BUY winning trade credits the investment plus 80% payout", async () => {
  const settled = await createExpiredTrade("BUY", 1.2);

  assert.ok(settled);
  assert.equal(settled.result, "WIN");
  assert.equal(settled.payout, 180);
  assert.equal(settled.profit, 80);
  assert.equal(await readBalance(account.user.id), 10080);
});

test("BUY losing trade does not return the investment", async () => {
  const settled = await createExpiredTrade("BUY", 1.0);

  assert.ok(settled);
  assert.equal(settled.result, "LOSS");
  assert.equal(settled.payout, 0);
  assert.equal(settled.profit, -100);
  assert.equal(await readBalance(account.user.id), 9900);
});

test("SELL winning trade credits the investment plus 80% payout", async () => {
  const settled = await createExpiredTrade("SELL", 1.0);

  assert.ok(settled);
  assert.equal(settled.result, "WIN");
  assert.equal(settled.payout, 180);
  assert.equal(await readBalance(account.user.id), 10080);
});

test("SELL losing trade does not return the investment", async () => {
  const settled = await createExpiredTrade("SELL", 1.2);

  assert.ok(settled);
  assert.equal(settled.result, "LOSS");
  assert.equal(settled.payout, 0);
  assert.equal(await readBalance(account.user.id), 9900);
});

test("DRAW returns the original investment", async () => {
  const settled = await createExpiredTrade("BUY", 1.1);

  assert.ok(settled);
  assert.equal(settled.result, "DRAW");
  assert.equal(settled.payout, 100);
  assert.equal(settled.profit, 0);
  assert.equal(await readBalance(account.user.id), 10000);
});

test("duplicate settlement does not credit the account twice", async () => {
  const firstSettlement = await createExpiredTrade("BUY", 1.2);

  assert.ok(firstSettlement);
  assert.equal(await readBalance(account.user.id), 10080);

  const secondSettlement = await settleExpiredTrades();

  assert.equal(
    secondSettlement.some((trade) => trade.id === firstSettlement.id),
    false
  );

  assert.equal(await readBalance(account.user.id), 10080);
});

test("opening a trade deducts investment and records a transaction", async () => {
  const trade = await createTrade(account.user.id, {
    direction: "BUY",
    asset: "EURUSD",
    amount: 100,
    duration: 60
  });

  assert.equal(trade.status, "OPEN");
  assert.equal(trade.amount, 100);
  assert.equal(await readBalance(account.user.id), 9900);

  const transaction = await Transaction.findOne({
    userId: account.user.id,
    tradeId: trade.id,
    type: "TRADE_OPEN"
  }).lean();

  assert.ok(transaction);
  assert.equal(transaction.amount, -100);
  assert.equal(transaction.balance, 9900);
});

test("invalid trade direction is rejected without changing balance", async () => {
  await assert.rejects(
    createTrade(account.user.id, {
      direction: "INVALID",
      amount: 100,
      duration: 60
    }),
    /Direction must be BUY or SELL/
  );

  assert.equal(await readBalance(account.user.id), 10000);
});

test("invalid investment amounts are rejected", async () => {
  for (const amount of [0, -1, 10000.01, 10.123, NaN]) {
    await assert.rejects(
      createTrade(account.user.id, {
        direction: "BUY",
        amount,
        duration: 60
      })
    );
  }

  assert.equal(await readBalance(account.user.id), 10000);
});

test("invalid trade durations are rejected", async () => {
  for (const duration of [0, 9, 86401, 10.5]) {
    await assert.rejects(
      createTrade(account.user.id, {
        direction: "BUY",
        amount: 100,
        duration
      })
    );
  }

  assert.equal(await readBalance(account.user.id), 10000);
});

test("insufficient demo balance prevents trade creation", async () => {
  await createTrade(account.user.id, {
    direction: "BUY",
    amount: 9000,
    duration: 60
  });

  await assert.rejects(
    createTrade(account.user.id, {
      direction: "BUY",
      amount: 2000,
      duration: 60
    }),
    /Insufficient demo balance/
  );

  assert.equal(await readBalance(account.user.id), 1000);
});

test("users cannot access another user's trades", async () => {
  const otherAccount = await createTestAccount();

  try {
    const trade = await createTrade(account.user.id, {
      direction: "BUY",
      amount: 100,
      duration: 60
    });

    assert.equal((await getOpenTrades(account.user.id)).length, 1);
    assert.equal((await getOpenTrades(otherAccount.user.id)).length, 0);

    assert.equal(
      await getTradeById(trade.id, otherAccount.user.id),
      null
    );

    assert.equal(await readBalance(account.user.id), 9900);
    assert.equal(await readBalance(otherAccount.user.id), 10000);
  } finally {
    await cleanupTestAccount(otherAccount.user.id);
  }
});

test("settlement credits only the trade owner's account", async () => {
  const otherAccount = await createTestAccount();

  try {
    const trade = await createTrade(account.user.id, {
      direction: "BUY",
      amount: 100,
      duration: 60
    });

    await Trade.updateOne(
      { id: trade.id },
      { $set: { expiryTime: Date.now() - 1000 } }
    );

    marketState.get("EURUSD").price = 1.2;

    await settleExpiredTrades();

    assert.equal(await readBalance(account.user.id), 10080);
    assert.equal(await readBalance(otherAccount.user.id), 10000);
  } finally {
    await cleanupTestAccount(otherAccount.user.id);
  }
});

test("account balance service returns only the requested user's balance", async () => {
  assert.deepEqual(await getAccountBalance(account.user.id), { balance: 10000, currency: "USD", demo: true });
});

