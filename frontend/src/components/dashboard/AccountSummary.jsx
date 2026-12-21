import { Wallet, TrendingUp, TrendingDown, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../../utils/formatCurrency';

function AccountSummary({
  balance = null,
  equity = null,
  currency = 'USD',
  profitLoss = null,
  loading = false,
}) {
  const [visible, setVisible] = useState(true);

  const isProfit = Number(profitLoss) >= 0;

  const displayValue = (value) => {
    if (loading) return 'Loading...';
    if (!visible) return '••••••';
    if (value === null || value === undefined) return '--';

    return formatCurrency(value, currency);
  };

  return (
    <div className="rounded-xl border border-[#252e3a] bg-[#121821] p-5">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-500/10 p-2.5 text-blue-400">
            <Wallet size={21} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Account Summary</h3>
            <p className="text-xs text-gray-500">Your trading account</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setVisible((previous) => !previous)}
          aria-label={visible ? 'Hide account amounts' : 'Show account amounts'}
          className="rounded-md p-2 text-gray-400 hover:bg-[#202a37] hover:text-white"
        >
          {visible ? <Eye size={17} /> : <EyeOff size={17} />}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-xs text-gray-500">Available Balance</p>
          <p className="text-2xl font-bold text-white">{displayValue(balance)}</p>
        </div>

        <div>
          <p className="mb-1 text-xs text-gray-500">Account Equity</p>
          <p className="text-2xl font-bold text-white">{displayValue(equity)}</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#252e3a] pt-4">
        <span className="text-xs text-gray-500">Total Profit / Loss</span>

        <span
          className={`flex items-center gap-1.5 text-sm font-semibold ${
            profitLoss === null || profitLoss === undefined
              ? 'text-gray-400'
              : isProfit
                ? 'text-emerald-400'
                : 'text-red-400'
          }`}
        >
          {profitLoss !== null &&
            profitLoss !== undefined &&
            (isProfit ? <TrendingUp size={15} /> : <TrendingDown size={15} />)}

          {displayValue(profitLoss)}
        </span>
      </div>
    </div>
  );
}

export default AccountSummary;
