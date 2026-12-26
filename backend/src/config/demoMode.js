export function isDemoMarketEnabled() {
  if (process.env.MARKET_DATA_MODE !== "simulated") {
    return false;
  }

  if (["development", "test"].includes(process.env.NODE_ENV)) {
    return true;
  }

  return (
    process.env.NODE_ENV === "production" &&
    process.env.DEMO_TRADING_ENABLED === "true"
  );
}
