import { useState } from 'react';
import useTradeHistory from '../hooks/useTradeHistory';
import TradeHistoryTable from '../components/history/TradeHistoryTable';
import TradeResult from '../components/trading/TradeResult';

function TradeHistoryPage() {
  const {
    trades,
    loading,
    error,
    pagination,
    filters,
    updateFilters,
    refreshHistory,
  } = useTradeHistory();

  const [selectedTrade, setSelectedTrade] = useState(null);

  // Normalize common backend naming conventions for the existing table.
  const normalizedTrades = trades.map((trade) => ({
    ...trade,
    id: trade.id ?? trade._id,
    direction: trade.direction ?? trade.side,
    amount: trade.amount ?? trade.investment,
    entryPrice: trade.entryPrice ?? trade.entry_price,
    exitPrice: trade.exitPrice ?? trade.exit_price,
    profitLoss: trade.profitLoss ?? trade.profit_loss,
    payoutPercentage: trade.payoutPercentage ?? trade.payout_percentage,
    openedAt: trade.openedAt ?? trade.opened_at,
    closedAt: trade.closedAt ?? trade.closed_at,
    result: trade.result ?? trade.outcome,
  }));

  return (
    <div className="min-h-screen space-y-5 bg-[#0b0e14] p-3 text-white sm:p-4 lg:p-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Trade History</h1>
        <p className="mt-2 text-sm text-[#8994a5]">
          Review your completed trading activity and settlement results.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#303b49] bg-[#121821] p-3">
        <div>
          <p className="text-sm font-medium text-white">Account trade history</p>
          <p className="mt-1 text-xs text-[#8994a5]">
            Records are loaded from the configured trade-history API.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshHistory}
          disabled={loading}
          className="rounded-lg border border-[#303b49] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#202a37] disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-[#ea3943]/30 bg-[#ea3943]/10 p-3">
          <p className="text-sm font-medium text-[#ea3943]">Unable to load backend trade history</p>
          <p className="mt-1 text-xs text-[#cbd5e1]">{error}</p>
        </div>
      )}

      <TradeHistoryTable
        trades={normalizedTrades}
        loading={loading}
        onTradeSelect={setSelectedTrade}
        page={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => {
          updateFilters({ ...filters, page: nextPage });
        }}
        currency="USD"
      />

      {selectedTrade && (
        <div className="max-w-xl">
          <TradeResult
            trade={selectedTrade}
            isDemo={false}
            onClose={() => setSelectedTrade(null)}
          />
        </div>
      )}
    </div>
  );
}

export default TradeHistoryPage;
