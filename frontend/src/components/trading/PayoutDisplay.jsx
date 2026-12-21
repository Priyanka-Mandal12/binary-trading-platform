import { ArrowUpRight, CircleDollarSign } from 'lucide-react';

function PayoutDisplay({ amount = 0, payoutPercentage, currency = 'USD' }) {
  const investment = Number(amount) || 0;
  const percentage = Number(payoutPercentage);

  const hasValidPayout = Number.isFinite(percentage) && percentage >= 0 && percentage <= 1000;

  const potentialProfit = hasValidPayout ? investment * (percentage / 100) : null;

  const potentialReturn = hasValidPayout ? investment + potentialProfit : null;

  const formatAmount = (value) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="rounded-xl border border-[#293442] bg-[#171f2a] p-4">
      {/* HEADER */}
      <div className="mb-4 flex items-center gap-2">
        <CircleDollarSign size={17} className="text-blue-400" />

        <h3 className="text-sm font-semibold text-gray-200">Potential Payout</h3>
      </div>

      {/* PAYOUT */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Investment</span>

          <span className="text-sm font-medium text-white">
            {formatAmount(investment)} {currency}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Payout Rate</span>

          <span className="text-sm font-medium text-emerald-400">
            {hasValidPayout ? `${percentage}%` : '—'}
          </span>
        </div>

        <div className="border-t border-[#293442] pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Potential Profit</span>

            <span className="text-sm font-semibold text-emerald-400">
              {potentialProfit !== null ? `+${formatAmount(potentialProfit)} ${currency}` : '—'}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-300">Total Return</span>

            <span className="flex items-center gap-1 text-lg font-bold text-emerald-400">
              <ArrowUpRight size={18} />

              {potentialReturn !== null ? `${formatAmount(potentialReturn)} ${currency}` : '—'}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-gray-500">
        Illustrative payout only. Actual payout and settlement depend on the applicable trading
        rules and backend response.
      </p>
    </div>
  );
}

export default PayoutDisplay;
