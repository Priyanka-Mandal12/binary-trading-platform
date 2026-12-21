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

function TradeResult({ trade, onClose }) {
  if (!trade) return null;

  const isWin = String(trade.result || '').toUpperCase() === 'WIN';
  const isLoss = String(trade.result || '').toUpperCase() === 'LOSS';

  const resultColor = isWin ? 'text-[#16c784]' : isLoss ? 'text-[#ea3943]' : 'text-gray-400';

  const resultBackground = isWin
    ? 'bg-[#16c784]/10 border-[#16c784]/20'
    : isLoss
      ? 'bg-[#ea3943]/10 border-[#ea3943]/20'
      : 'bg-gray-500/10 border-gray-500/20';

  const formatValue = (value) => {
    if (value === null || value === undefined || value === '') {
      return '—';
    }

    return Number.isFinite(Number(value))
      ? Number(value).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 6,
        })
      : String(value);
  };

  const formatDate = (value) => {
    if (!value) return '—';

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
  };

  const currency = trade.currency || 'USD';
  const profitLoss = Number(trade.profitLoss);

  return (
    <div className="w-full max-w-lg rounded-xl border border-[#252e3a] bg-[#121821] p-5 shadow-2xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-[#8994a5]">Trade Summary</p>
          <h2 className="mt-1 text-lg font-semibold text-white">Completed Trade</h2>
        </div>

        <div
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${resultBackground} ${resultColor}`}
        >
          {isWin ? (
            <CheckCircle2 size={17} />
          ) : isLoss ? (
            <XCircle size={17} />
          ) : (
            <Clock3 size={17} />
          )}

          {trade.result || 'PENDING'}
        </div>
      </div>

      <div className={`mb-5 rounded-xl border p-4 ${resultBackground}`}>
        <p className="text-sm text-[#8994a5]">
          {isWin ? 'Profit earned' : isLoss ? 'Loss incurred' : 'Trade result'}
        </p>

        <div className={`mt-2 flex items-center gap-2 ${resultColor}`}>
          {isWin ? <TrendingUp size={25} /> : isLoss ? <TrendingDown size={25} /> : null}

          <span className="text-3xl font-bold">
            {trade.profitLoss === null || trade.profitLoss === undefined
              ? '—'
              : `${profitLoss > 0 ? '+' : ''}${formatValue(profitLoss)} ${currency}`}
          </span>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-[#19212c] p-3">
          <p className="text-xs text-[#8994a5]">Asset</p>
          <p className="mt-1 font-semibold text-white">{trade.asset || '—'}</p>
        </div>

        <div className="rounded-lg bg-[#19212c] p-3">
          <p className="text-xs text-[#8994a5]">Direction</p>
          <p
            className={`mt-1 flex items-center gap-1 font-semibold ${
              String(trade.direction).toUpperCase() === 'BUY' ? 'text-[#16c784]' : 'text-[#ea3943]'
            }`}
          >
            {String(trade.direction).toUpperCase() === 'BUY' ? (
              <ArrowUpRight size={16} />
            ) : (
              <ArrowDownRight size={16} />
            )}
            {trade.direction || '—'}
          </p>
        </div>

        <div className="rounded-lg bg-[#19212c] p-3">
          <p className="text-xs text-[#8994a5]">Investment</p>
          <p className="mt-1 font-semibold text-white">
            {formatValue(trade.amount)} {currency}
          </p>
        </div>

        <div className="rounded-lg bg-[#19212c] p-3">
          <p className="text-xs text-[#8994a5]">Payout</p>
          <p className="mt-1 font-semibold text-white">
            {trade.payoutPercentage !== null && trade.payoutPercentage !== undefined
              ? `${formatValue(trade.payoutPercentage)}%`
              : '—'}
          </p>
        </div>
      </div>

      <div className="space-y-3 border-t border-[#252e3a] pt-4">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-[#8994a5]">Entry Price</span>
          <span className="font-medium text-white">{formatValue(trade.entryPrice)}</span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-[#8994a5]">Exit Price</span>
          <span className="font-medium text-white">{formatValue(trade.exitPrice)}</span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-[#8994a5]">Opened At</span>
          <span className="text-right text-white">{formatDate(trade.openedAt)}</span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-[#8994a5]">Closed At</span>
          <span className="text-right text-white">{formatDate(trade.closedAt)}</span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-[#8994a5]">
            <Wallet size={15} />
            Trade ID
          </span>
          <span className="max-w-[60%] truncate text-white">{trade.id || '—'}</span>
        </div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-lg bg-[#202a37] py-3 text-sm font-semibold text-white transition hover:bg-[#2b3746]"
        >
          Close
        </button>
      )}
    </div>
  );
}

export default TradeResult;
