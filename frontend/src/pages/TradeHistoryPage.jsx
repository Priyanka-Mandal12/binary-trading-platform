import { useState } from 'react';
import { useSelector } from 'react-redux';

import TradeHistoryTable from '../components/history/TradeHistoryTable';
import TradeResult from '../components/trading/TradeResult';

function TradeHistoryPage() {
  const completedTrades = useSelector((state) => state.trading.completedTrades);

  const [selectedTrade, setSelectedTrade] = useState(null);

  return (
    <div className="min-h-screen space-y-5 bg-[#0b0e14] p-3 text-white sm:p-4 lg:p-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Trade History</h1>

        <p className="mt-2 text-sm text-[#8994a5]">
          Review your completed trading activity and settlement results.
        </p>
      </div>

      <div className="rounded-lg border border-[#f0b90b]/20 bg-[#f0b90b]/5 p-3">
        <p className="text-xs leading-relaxed text-[#d6b65c]">
          Demo history: These trades and their results are simulated. They are not real executed
          trades or actual financial outcomes.
        </p>
      </div>

      <TradeHistoryTable
        trades={completedTrades}
        loading={false}
        onTradeSelect={setSelectedTrade}
        page={1}
        totalPages={1}
        currency="USD"
      />

      {selectedTrade && (
        <div className="max-w-xl">
          <TradeResult trade={selectedTrade} onClose={() => setSelectedTrade(null)} />
        </div>
      )}
    </div>
  );
}

export default TradeHistoryPage;
