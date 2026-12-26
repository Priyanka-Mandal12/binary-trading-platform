import "dotenv/config";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import User from "../src/models/User.js";
import Session from "../src/models/Session.js";
import TradingAccount from "../src/models/TradingAccount.js";
import Trade from "../src/models/Trade.js";
import Transaction from "../src/models/Transaction.js";
import { registerUser, loginUser } from "../src/services/authService.js";

export async function connectTestDatabase() {
  process.env.NODE_ENV = "test";
  process.env.MARKET_DATA_MODE = "simulated";

  const uri = process.env.MONGODB_TEST_URI;

  if (!uri) {
    throw new Error("MONGODB_TEST_URI is not configured.");
  }

  if (uri === process.env.MONGODB_URI) {
    throw new Error("Refusing to run tests against the production database.");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10
  });

  if (mongoose.connection.name !== "binary_trading_platform_test") {
    await mongoose.disconnect();
    throw new Error(
      `Unsafe test database: ${mongoose.connection.name}`
    );
  }

  console.log("TEST DATABASE CONNECTED:", mongoose.connection.name);
}

export async function disconnectTestDatabase() {
  await mongoose.disconnect();
}

export async function createTestAccount() {
  const email = `test-${randomUUID()}@example.test`;
  const password = "TestPassword123!";

  const user = await registerUser({
    fullName: "Automated Test User",
    email,
    password
  });

  const login = await loginUser({ email, password });

  return {
    user,
    token: login.token,
    authorization: `Bearer ${login.token}`,
    email
  };
}

export async function cleanupTestAccount(userId) {
  if (!userId) return;

  const ownerId = new mongoose.Types.ObjectId(userId);

  await Promise.all([
    Session.deleteMany({ userId: ownerId }),
    Trade.deleteMany({ userId: ownerId }),
    Transaction.deleteMany({ userId: ownerId }),
    TradingAccount.deleteMany({ userId: ownerId }),
    User.deleteOne({ _id: ownerId })
  ]);
}
