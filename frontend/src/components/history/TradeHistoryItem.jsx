import { TrendingUp, TrendingDown, Clock3, CalendarDays } from 'lucide-react';
import Badge from '../common/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatTime } from '../../utils/formatTime';

function TradeHistoryItem({ trade, currency = 'USD', onClick }) {
  if (!trade) return null;

  const direction = trade.direction?.toUpperCase();
  const isBuy = direction === 'BUY';
  const result = trade.result?.toUpperCase();
  const isWin = result === 'WIN';

  const profitLoss =
    trade.profitLoss === null || trade.profitLoss === undefined ? null : Number(trade.profitLoss);

  const statusVariant = result === 'WIN' ? 'success' : result === 'LOSS' ? 'danger' : 'neutral';

  return (
    <button
      type="button"
      onClick={() => onClick?.(trade)}
      className="
        w-full rounded-xl border border-[#252e3a]
        bg-[#121821] p-4 text-left transition-colors
        hover:border-[#3b82f6]/50 hover:bg-[#19212c]
      "
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">{trade.asset || '--'}</p>

          <div className="mt-1 flex items-center gap-2">
            <span className={isBuy ? 'text-emerald-400' : 'text-red-400'}>
              {isBuy ? (
                <TrendingUp size={14} className="inline" />
              ) : (
                <TrendingDown size={14} className="inline" />
              )}{' '}
              {direction || '--'}
            </span>

            <span className="text-xs text-gray-500">{trade.id ? `#${trade.id}` : ''}</span>
          </div>
        </div>

        <Badge variant={statusVariant}>{result || 'PENDING'}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-gray-500">Investment</p>
          <p className="mt-1 text-sm font-medium text-gray-200">
            {trade.amount === null || trade.amount === undefined
              ? '--'
              : formatCurrency(trade.amount, currency)}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Profit / Loss</p>
          <p
            className={`mt-1 text-sm font-semibold ${
              profitLoss === null
                ? 'text-gray-400'
                : profitLoss >= 0
                  ? 'text-emerald-400'
                  : 'text-red-400'
            }`}
          >
            {profitLoss === null ? '--' : formatCurrency(profitLoss, currency)}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Entry Price</p>
          <p className="mt-1 text-sm text-gray-200">{trade.entryPrice ?? '--'}</p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Exit Price</p>
          <p className="mt-1 text-sm text-gray-200">{trade.exitPrice ?? '--'}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#252e3a] pt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <CalendarDays size={13} />
          {trade.closedAt
            ? formatTime(trade.closedAt, { includeDate: true, includeSeconds: false })
            : '--'}
        </span>

        {trade.expiryAt && (
          <span className="flex items-center gap-1.5">
            <Clock3 size={13} />
            Expiry: {formatTime(trade.expiryAt)}
          </span>
        )}
      </div>
    </button>
  );
}

export default TradeHistoryItem;
