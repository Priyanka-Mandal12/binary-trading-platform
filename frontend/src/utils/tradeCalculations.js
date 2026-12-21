/**
 * Calculates the potential profit from an investment.
 * This is an estimate only; actual payout is determined by the backend.
 */
export function calculatePotentialProfit(amount, payoutPercentage) {
  const investment = Number(amount);
  const payout = Number(payoutPercentage);

  if (!Number.isFinite(investment) || !Number.isFinite(payout) || investment < 0 || payout < 0) {
    return null;
  }

  return Number(((investment * payout) / 100).toFixed(2));
}

/**
 * Calculates the potential total return.
 * This is illustrative and not an actual trade settlement.
 */
export function calculatePotentialReturn(amount, payoutPercentage) {
  const investment = Number(amount);
  const profit = calculatePotentialProfit(amount, payoutPercentage);

  if (!Number.isFinite(investment) || investment < 0 || profit === null) {
    return null;
  }

  return Number((investment + profit).toFixed(2));
}

/**
 * Calculates profit or loss from an authoritative trade result.
 */
export function calculateProfitLoss(investment, returnedAmount) {
  const amount = Number(investment);
  const returned = Number(returnedAmount);

  if (!Number.isFinite(amount) || !Number.isFinite(returned) || amount < 0 || returned < 0) {
    return null;
  }

  return Number((returned - amount).toFixed(2));
}

export default {
  calculatePotentialProfit,
  calculatePotentialReturn,
  calculateProfitLoss,
};
