import {
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  History,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

function TradeHistoryTable({
  trades = [],
  loading = false,
  onTradeSelect,
  page = 1,
  totalPages = 1,
  onPageChange,
  currency = 'USD',
}) {
  const formatValue = (value, maximumFractionDigits = 2) => {
    if (value === null || value === undefined || value === '') {
      return '—';
    }

    const number = Number(value);

    if (!Number.isFinite(number)) return '—';

    return number.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits,
    });
  };

  const formatDate = (value) => {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleString();
  };

  const getResultStyle = (result) => {
    const normalized = String(result || '').toUpperCase();

    if (normalized === 'WIN') {
      return 'bg-[#16c784]/10 text-[#16c784]';
    }

    if (normalized === 'LOSS') {
      return 'bg-[#ea3943]/10 text-[#ea3943]';
    }

    return 'bg-gray-500/10 text-gray-400';
  };

  return (
    <section className="overflow-hidden rounded-xl border border-[#252e3a] bg-[#121821]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e3a] px-4 py-4">
        <div className="flex items-center gap-2">
          <History size={18} className="text-[#60a5fa]" />

          <div>
            <h2 className="text-sm font-semibold text-white">Trade History</h2>

            <p className="mt-1 text-xs text-[#8994a5]">Your completed trading activity</p>
          </div>
        </div>

        <span className="rounded-md bg-[#19212c] px-3 py-1.5 text-xs text-[#8994a5]">
          {trades.length} records
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#252e3a] bg-[#19212c]">
              {[
                'Asset',
                'Direction',
                'Investment',
                'Entry Price',
                'Exit Price',
                'Result',
                'Profit / Loss',
                'Closed At',
                'Details',
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-[#8994a5]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <tr key={index} className="border-b border-[#252e3a]">
                  {Array.from({ length: 9 }).map((__, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-4">
                      <div className="h-4 w-20 animate-pulse rounded bg-[#202a37]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : trades.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center">
                  <History size={28} className="mx-auto text-[#566273]" />

                  <p className="mt-3 text-sm font-medium text-white">No completed trades yet</p>

                  <p className="mt-1 text-xs text-[#8994a5]">
                    Your completed trades will appear here.
                  </p>
                </td>
              </tr>
            ) : (
              trades.map((trade) => {
                const isBuy = String(trade.direction).toUpperCase() === 'BUY';

                const profitLoss = Number(trade.profitLoss);

                return (
                  <tr
                    key={trade.id}
                    className="border-b border-[#252e3a] transition hover:bg-[#19212c]/70"
                  >
                    <td className="px-4 py-4 text-sm font-semibold text-white">
                      {trade.asset || '—'}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isBuy ? 'text-[#16c784]' : 'text-[#ea3943]'
                        }`}
                      >
                        {isBuy ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}

                        {trade.direction || '—'}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-sm text-white">
                      {formatValue(trade.amount)} {trade.currency || currency}
                    </td>

                    <td className="px-4 py-4 text-sm text-[#cbd5e1]">
                      {formatValue(trade.entryPrice, 8)}
                    </td>

                    <td className="px-4 py-4 text-sm text-[#cbd5e1]">
                      {formatValue(trade.exitPrice, 8)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-md px-2 py-1 text-[10px] font-bold ${getResultStyle(trade.result)}`}
                      >
                        {trade.result || 'PENDING'}
                      </span>
                    </td>

                    <td
                      className={`px-4 py-4 text-sm font-semibold ${
                        Number.isFinite(profitLoss)
                          ? profitLoss > 0
                            ? 'text-[#16c784]'
                            : profitLoss < 0
                              ? 'text-[#ea3943]'
                              : 'text-white'
                          : 'text-[#8994a5]'
                      }`}
                    >
                      {trade.profitLoss === null || trade.profitLoss === undefined
                        ? '—'
                        : `${profitLoss > 0 ? '+' : ''}${formatValue(profitLoss)} ${trade.currency || currency}`}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#8994a5]">
                      {formatDate(trade.closedAt)}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => onTradeSelect?.(trade)}
                        disabled={!onTradeSelect}
                        title="View trade details"
                        className="rounded-md p-2 text-[#8994a5] transition hover:bg-[#202a37] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#252e3a] px-4 py-3">
          <p className="text-xs text-[#8994a5]">
            Page {page} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
              className="rounded-md border border-[#303b49] p-2 text-[#a0aaba] hover:bg-[#202a37] disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange?.(page + 1)}
              className="rounded-md border border-[#303b49] p-2 text-[#a0aaba] hover:bg-[#202a37] disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default TradeHistoryTable;
