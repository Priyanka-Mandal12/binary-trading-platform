import test from "node:test";
import assert from "node:assert/strict";
import { isDemoMarketEnabled } from "../src/config/demoMode.js";

function withEnvironment(values, callback) {
  const keys = Object.keys(values);
  const previous = Object.fromEntries(
    keys.map((key) => [key, process.env[key]])
  );

  try {
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }

    callback();
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous[key];
      }
    }
  }
}

test("development simulation remains enabled", () => {
  withEnvironment(
    { NODE_ENV: "development", MARKET_DATA_MODE: "simulated" },
    () => assert.equal(isDemoMarketEnabled(), true)
  );
});

test("test simulation remains enabled", () => {
  withEnvironment(
    { NODE_ENV: "test", MARKET_DATA_MODE: "simulated" },
    () => assert.equal(isDemoMarketEnabled(), true)
  );
});

test("production simulation is disabled without explicit approval", () => {
  withEnvironment(
    {
      NODE_ENV: "production",
      MARKET_DATA_MODE: "simulated",
      DEMO_TRADING_ENABLED: undefined
    },
    () => assert.equal(isDemoMarketEnabled(), false)
  );
});

test("production simulation is enabled with explicit demo flag", () => {
  withEnvironment(
    {
      NODE_ENV: "production",
      MARKET_DATA_MODE: "simulated",
      DEMO_TRADING_ENABLED: "true"
    },
    () => assert.equal(isDemoMarketEnabled(), true)
  );
});

test("production simulation remains disabled when demo flag is false", () => {
  withEnvironment(
    {
      NODE_ENV: "production",
      MARKET_DATA_MODE: "simulated",
      DEMO_TRADING_ENABLED: "false"
    },
    () => assert.equal(isDemoMarketEnabled(), false)
  );
});

test("simulation remains disabled when market mode is not simulated", () => {
  withEnvironment(
    {
      NODE_ENV: "production",
      MARKET_DATA_MODE: "live",
      DEMO_TRADING_ENABLED: "true"
    },
    () => assert.equal(isDemoMarketEnabled(), false)
  );
});
