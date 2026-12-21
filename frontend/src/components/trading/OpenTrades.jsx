import { Activity, ArrowDownRight, ArrowUpRight, Clock3, ExternalLink } from 'lucide-react';

import TradeCountdown from './TradeCountdown';

function formatExpiry(expiryAt) {
  if (!expiryAt) return '—';

  const date = new Date(expiryAt);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatPrice(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return '—';

  return number.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 5,
  });
}

function OpenTrades({ trades = [], loading = false, onTradeSelect, onTradeExpire }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#293442] bg-[#121821]">
      <div className="flex items-center justify-between border-b border-[#293442] px-4 py-4">
        <div className="flex items-center gap-2">
          <Activity size={17} className="text-blue-400" />

          <h3 className="text-sm font-semibold text-white">Open Trades</h3>

          <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-400">
            {trades.length}
          </span>
        </div>

        <span className="text-[11px] text-gray-500">Active positions</span>
      </div>

      {loading ? (
        <div className="space-y-3 p-4">
          {[1, 2].map((item) => (
            <div key={item} className="h-16 animate-pulse rounded-lg bg-[#202a37]" />
          ))}
        </div>
      ) : trades.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#1b2532]">
            <Clock3 size={22} className="text-gray-500" />
          </div>

          <p className="text-sm font-medium text-gray-300">No open trades</p>

          <p className="mt-1 max-w-xs text-xs text-gray-500">
            Your active positions will appear here after a demo trade is created.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#252e3a]">
          {trades.map((trade) => {
            const isBuy = trade.direction === 'BUY';

            return (
              <div key={trade.id} className="space-y-4 px-4 py-4 transition hover:bg-[#171f2a]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-[130px] items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        isBuy ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}
                    >
                      {isBuy ? <ArrowUpRight size={19} /> : <ArrowDownRight size={19} />}
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-white">{trade.asset || '—'}</p>

                      <p
                        className={`mt-1 text-[10px] font-semibold ${
                          isBuy ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {trade.direction || '—'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">Investment</p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {trade.amount ?? '—'} {trade.currency || ''}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">Entry Price</p>
                    <p className="mt-1 text-sm font-medium text-gray-200">
                      {formatPrice(trade.entryPrice)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">Expiry</p>
                    <p className="mt-1 text-sm font-medium text-gray-200">
                      {formatExpiry(trade.expiryAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-medium text-blue-400">
                      {trade.status || 'OPEN'}
                    </span>

                    {onTradeSelect && (
                      <button
                        type="button"
                        onClick={() => onTradeSelect(trade)}
                        title="View trade details"
                        aria-label={`View ${trade.asset || ''} trade details`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-[#293442] hover:text-white"
                      >
                        <ExternalLink size={15} />
                      </button>
                    )}
                  </div>
                </div>

                <TradeCountdown
                  expiryAt={trade.expiryAt}
                  onExpire={() => onTradeExpire?.(trade.id)}
                />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default OpenTrades;
