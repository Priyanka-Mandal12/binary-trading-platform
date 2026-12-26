import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual
} from "node:crypto";
import { promisify } from "node:util";
import mongoose from "mongoose";

import User from "../models/User.js";
import Session from "../models/Session.js";
import TradingAccount from "../models/TradingAccount.js";
import Transaction from "../models/Transaction.js";

const scrypt = promisify(scryptCallback);

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const PASSWORD_KEY_LENGTH = 64;
const INITIAL_DEMO_BALANCE = 10000;

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    name: user.fullName,
    email: user.email,
    phone: user.phone,
    currency: user.currency,
    demo: true
  };
}

async function hashPassword(password, salt) {
  const derivedKey = await scrypt(
    password,
    salt,
    PASSWORD_KEY_LENGTH
  );

  return derivedKey.toString("hex");
}

async function verifyPassword(password, salt, storedHash) {
  const candidateHash = await hashPassword(password, salt);
  const candidateBuffer = Buffer.from(candidateHash, "hex");
  const storedBuffer = Buffer.from(storedHash, "hex");

  return candidateBuffer.length === storedBuffer.length &&
    timingSafeEqual(candidateBuffer, storedBuffer);
}

function validationError(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

export async function registerUser(payload = {}) {
  const fullName = String(payload.fullName ?? payload.name ?? "").trim();
  const email = normalizeEmail(payload.email);
  const phone = String(payload.phone ?? "").trim();
  const password = payload.password;

  if (!fullName || !email || typeof password !== "string" || !password) {
    throw validationError("Name, email, and password are required.");
  }

  if (fullName.length > 100) {
    throw validationError("Name must not exceed 100 characters.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw validationError("Please provide a valid email address.");
  }

  if (password.length < 8 || password.length > 128) {
    throw validationError("Password must be between 8 and 128 characters.");
  }

  if (phone.length > 30) {
    throw validationError("Phone number must not exceed 30 characters.");
  }

  const salt = randomBytes(16).toString("hex");
  const passwordHash = await hashPassword(password, salt);

  const dbSession = await mongoose.startSession();
  let createdUser;

  try {
    await dbSession.withTransaction(async () => {
      const existingUser = await User.findOne({ email })
        .session(dbSession);

      if (existingUser) {
        const error = new Error(
          "An account with this email already exists."
        );
        error.status = 409;
        throw error;
      }

      const [user] = await User.create(
        [{
          fullName,
          email,
          phone,
          currency: "USD",
          salt,
          passwordHash
        }],
        { session: dbSession }
      );

      await TradingAccount.create(
        [{
          userId: user._id,
          balance: INITIAL_DEMO_BALANCE,
          initialBalance: INITIAL_DEMO_BALANCE,
          currency: "USD",
          accountType: "DEMO"
        }],
        { session: dbSession }
      );

      await Transaction.create(
        [{
          id: randomUUID(),
          userId: user._id,
          tradeId: null,
          type: "DEMO_INITIAL_BALANCE",
          amount: INITIAL_DEMO_BALANCE,
          description: "Initial demo trading balance",
          balance: INITIAL_DEMO_BALANCE,
          timestamp: Date.now()
        }],
        { session: dbSession }
      );

      createdUser = user;
    });

    return publicUser(createdUser);
  } catch (error) {
    if (error.code === 11000) {
      const duplicateError = new Error(
        "An account with this email already exists."
      );
      duplicateError.status = 409;
      throw duplicateError;
    }

    throw error;
  } finally {
    await dbSession.endSession();
  }
}

export async function loginUser(payload = {}) {
  const email = normalizeEmail(payload.email);
  const password = payload.password;

  if (typeof password !== "string") {
    const error = new Error("Invalid email or password.");
    error.status = 401;
    throw error;
  }

  const user = await User.findOne({ email })
    .select("+salt +passwordHash");

  if (
    !user ||
    !(await verifyPassword(password, user.salt, user.passwordHash))
  ) {
    const error = new Error("Invalid email or password.");
    error.status = 401;
    throw error;
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await Session.create({
    userId: user._id,
    tokenHash,
    expiresAt
  });

  return {
    token,
    user: publicUser(user)
  };
}

export async function getUserFromAuthorizationHeader(authorization) {
  if (typeof authorization !== "string") return null;

  const match = authorization.match(/^Bearer\s+([a-f0-9]{64})$/i);
  if (!match) return null;

  const tokenHash = hashToken(match[1]);

  const session = await Session.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() }
  }).populate("userId");

  if (!session || !session.userId) return null;

  return publicUser(session.userId);
}

export async function revokeSession(authorization) {
  if (typeof authorization !== "string") return false;

  const match = authorization.match(/^Bearer\s+([a-f0-9]{64})$/i);
  if (!match) return false;

  const result = await Session.deleteOne({
    tokenHash: hashToken(match[1])
  });

  return result.deletedCount > 0;
}
