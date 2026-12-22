import {
  CheckCircle2,
  XCircle,
  TrendingUp,
  TrendingDown,
  Clock3,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

function TradeResult({ trade, onClose, isDemo = true }) {
  if (!trade) return null;

  const isWin = String(trade.result || '').toUpperCase() === 'WIN';
  const isLoss = String(trade.result || '').toUpperCase() === 'LOSS';

  const accent = isWin ? 'text-[#16c784]' : isLoss ? 'text-[#ea3943]' : 'text-gray-400';

  const borderColor = isWin
    ? 'border-[#16c784]/30'
    : isLoss
      ? 'border-[#ea3943]/30'
      : 'border-[#303b49]';

  const background = isWin
    ? 'bg-[#16c784]/[0.06]'
    : isLoss
      ? 'bg-[#ea3943]/[0.06]'
      : 'bg-[#121821]';

  const formatValue = (value) => {
    if (value === null || value === undefined || value === '') {
      return 'â€”';
    }

    return Number.isFinite(Number(value))
      ? Number(value).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 6,
        })
      : String(value);
  };

  const formatDate = (value) => {
    if (!value) return 'â€”';

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? 'â€”' : date.toLocaleString();
  };

  const currency = trade.currency || 'USD';
  const profitLoss =
    trade.profitLoss === null || trade.profitLoss === undefined ? null : Number(trade.profitLoss);

  const hasProfitLoss = Number.isFinite(profitLoss);

  return (
    <div
      className={`w-full min-w-0 overflow-hidden rounded-xl border ${borderColor} ${background} shadow-lg`}
    >
      {/* Result Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e3a] px-4 py-4 sm:px-5">
        <div>
          <div className="flex items-center gap-2">
            {isWin ? (
              <CheckCircle2 size={20} className={accent} />
            ) : isLoss ? (
              <XCircle size={20} className={accent} />
            ) : (
              <Clock3 size={20} className={accent} />
            )}

            <h2 className="text-base font-bold text-white">{isDemo ? "Demo Trade Completed" : "Trade Details"}</h2>
          </div>

          <p className="mt-1 text-xs text-[#8994a5]">
            {trade.asset || 'Trading instrument'} Â· {trade.direction || 'â€”'} Â· Demo settlement
          </p>
        </div>

        <span className={`rounded-lg border px-4 py-2 text-sm font-bold ${borderColor} ${accent}`}>
          {isWin ? 'WIN' : isLoss ? 'LOSS' : trade.result || 'PENDING'}
        </span>
      </div>

      {/* Main Result */}
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 sm:p-5">
        <div className="rounded-lg border border-[#252e3a] bg-[#0b0e14]/60 p-4">
          <p className="text-xs text-[#8994a5]">
            {isWin ? 'Profit Earned' : isLoss ? 'Loss Incurred' : 'Profit / Loss'}
          </p>

          <div className={`mt-2 flex items-center gap-2 ${accent}`}>
            {isWin ? <TrendingUp size={22} /> : isLoss ? <TrendingDown size={22} /> : null}

            <span className="text-2xl font-bold">
              {hasProfitLoss
                ? `${profitLoss > 0 ? '+' : ''}${formatValue(profitLoss)} ${currency}`
                : 'Not available'}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-[#252e3a] bg-[#0b0e14]/60 p-4">
          <p className="text-xs text-[#8994a5]">Investment</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {formatValue(trade.amount)} {currency}
          </p>
        </div>

        <div className="rounded-lg border border-[#252e3a] bg-[#0b0e14]/60 p-4">
          <p className="text-xs text-[#8994a5]">Payout Rate</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {trade.payoutPercentage !== null && trade.payoutPercentage !== undefined
              ? `${formatValue(trade.payoutPercentage)}%`
              : 'â€”'}
          </p>
        </div>
      </div>

      {/* Trade Details */}
      <div className="grid grid-cols-2 gap-4 border-t border-[#252e3a] px-4 py-4 sm:grid-cols-4 sm:px-5">
        <div>
          <p className="text-xs text-[#8994a5]">Asset</p>
          <p className="mt-1 text-sm font-semibold text-white">{trade.asset || 'â€”'}</p>
        </div>

        <div>
          <p className="text-xs text-[#8994a5]">Direction</p>
          <p
            className={`mt-1 flex items-center gap-1 text-sm font-semibold ${
              String(trade.direction).toUpperCase() === 'BUY' ? 'text-[#16c784]' : 'text-[#ea3943]'
            }`}
          >
            {String(trade.direction).toUpperCase() === 'BUY' ? (
              <ArrowUpRight size={15} />
            ) : (
              <ArrowDownRight size={15} />
            )}
            {trade.direction || 'â€”'}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#8994a5]">Entry Price</p>
          <p className="mt-1 text-sm font-semibold text-white">{formatValue(trade.entryPrice)}</p>
        </div>

        <div>
          <p className="text-xs text-[#8994a5]">Exit Price</p>
          <p className="mt-1 text-sm font-semibold text-white">{formatValue(trade.exitPrice)}</p>
        </div>
      </div>

      {/* Timing and ID */}
      <div className="grid grid-cols-1 gap-3 border-t border-[#252e3a] px-4 py-4 sm:grid-cols-3 sm:px-5">
        <div>
          <p className="text-xs text-[#8994a5]">Opened At</p>
          <p className="mt-1 text-xs text-white">{formatDate(trade.openedAt)}</p>
        </div>

        <div>
          <p className="text-xs text-[#8994a5]">Closed At</p>
          <p className="mt-1 text-xs text-white">{formatDate(trade.closedAt)}</p>
        </div>

        <div>
          <p className="flex items-center gap-1 text-xs text-[#8994a5]">
            <Wallet size={13} />
            Trade ID
          </p>
          <p className="mt-1 truncate text-xs text-white">{trade.id || 'â€”'}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252e3a] px-4 py-3 sm:px-5">
        <p className="text-xs text-[#8994a5]">{isDemo ? "This is a simulated demo trading result." : "Trade information returned by the account history service."}</p>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#202a37] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#2b3746]"
          >
            Dismiss Result
          </button>
        )}
      </div>
    </div>
  );
}

export default TradeResult;
