import { DEMO_PAYOUT_RATE } from "../data/demoMarket.js";

export function calculatePlatformExposure(trades = []) {
  const openTrades = trades.filter((trade) => trade.status === "OPEN");

  const buyInvestment = openTrades
    .filter((trade) => trade.direction === "BUY")
    .reduce((sum, trade) => sum + Number(trade.amount), 0);

  const sellInvestment = openTrades
    .filter((trade) => trade.direction === "SELL")
    .reduce((sum, trade) => sum + Number(trade.amount), 0);

  const buyPayout = buyInvestment * (1 + DEMO_PAYOUT_RATE);
  const sellPayout = sellInvestment * (1 + DEMO_PAYOUT_RATE);

  return {
    buyInvestment,
    sellInvestment,
    buyPayout,
    sellPayout,
    buyOutcome: {
      winningPayout: buyPayout,
      losingInvestment: sellInvestment,
      platformNet: sellInvestment - buyPayout
    },
    sellOutcome: {
      winningPayout: sellPayout,
      losingInvestment: buyInvestment,
      platformNet: buyInvestment - sellPayout
    },
    payoutRate: DEMO_PAYOUT_RATE,
    openTradeCount: openTrades.length,
    currency: "USD",
    timestamp: Date.now()
  };
}
