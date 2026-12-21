import { Wallet, TrendingUp, Eye, EyeOff } from 'lucide-react';

import { useState } from 'react';

function BalanceCard({ balance, currency = 'USD', loading = false }) {
  const [showBalance, setShowBalance] = useState(true);

  const numericBalance = Number(balance);

  const hasBalance = balance !== null && balance !== undefined && Number.isFinite(numericBalance);

  const formattedBalance = hasBalance
    ? new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(numericBalance)
    : '—';

  return (
    <div className="rounded-xl border border-[#293442] bg-[#171f2a] p-4">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
            <Wallet size={18} className="text-blue-400" />
          </div>

          <div>
            <p className="text-xs text-gray-500">Available Balance</p>

            <p className="text-xs font-medium text-gray-300">Trading Account</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowBalance(!showBalance)}
          aria-label={showBalance ? 'Hide balance' : 'Show balance'}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-[#252e3a] hover:text-white"
        >
          {showBalance ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </div>

      {/* BALANCE */}
      <div className="mt-5">
        {loading ? (
          <div className="h-8 w-36 animate-pulse rounded-md bg-[#293442]" />
        ) : (
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {showBalance ? `${hasBalance ? formattedBalance : '—'} ${currency}` : '••••••••'}
          </h2>
        )}
      </div>

      {/* FOOTER */}
      <div className="mt-4 flex items-center gap-2 border-t border-[#293442] pt-3">
        <TrendingUp size={14} className="text-blue-400" />

        <span className="text-[11px] text-gray-500">Account balance provided by the platform</span>
      </div>
    </div>
  );
}

export default BalanceCard;

