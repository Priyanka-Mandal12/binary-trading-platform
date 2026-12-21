import { useState } from 'react';
import { Activity, ChevronDown, ChevronUp } from 'lucide-react';

import TradeForm from './TradeForm';
import OpenTrades from './OpenTrades';
import TradeResult from './TradeResult';

function TradingPanel({
  balance,
  currency = 'USD',
  payoutPercentage,
  minAmount = 1,
  maxAmount,
  openTrades = [],
  tradesLoading = false,
  submitting = false,
  onTradeIntent,
  onTradeSelect,
}) {
  const [selectedResult, setSelectedResult] = useState(null);
  const [showOpenTrades, setShowOpenTrades] = useState(true);

  const handleTradeIntent = (tradeDetails) => {
    if (!onTradeIntent) return;

    // This only forwards the user's trade intent.
    // Actual execution and confirmation must come from the backend.
    onTradeIntent(tradeDetails);
  };

  const handleTradeSelect = (trade) => {
    onTradeSelect?.(trade);

    if (trade?.result) {
      setSelectedResult(trade);
    }
  };

  const handleCloseResult = () => {
    setSelectedResult(null);
  };

  return (
    <aside className="flex h-full min-h-[600px] w-full flex-col gap-4 rounded-xl border border-[#252e3a] bg-[#0f141d] p-3 sm:p-4">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-[#252e3a] pb-3">
        <div>
          <h2 className="text-base font-bold text-white">Trading Panel</h2>
          <p className="mt-1 text-xs text-[#8994a5]">Configure and manage your trades</p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#3b82f6]/10 text-[#60a5fa]">
          <Activity size={18} />
        </div>
      </div>

      {/* Trade Form */}
      <div className="min-w-0">
        <TradeForm
          balance={balance}
          currency={currency}
          payoutPercentage={payoutPercentage}
          minAmount={minAmount}
          maxAmount={maxAmount}
          submitting={submitting}
          onTradeIntent={handleTradeIntent}
        />
      </div>

      {/* Open Trades */}
      <section className="min-w-0 overflow-hidden rounded-lg border border-[#252e3a] bg-[#121821]">
        <button
          type="button"
          onClick={() => setShowOpenTrades((previous) => !previous)}
          className="flex w-full items-center justify-between gap-3 px-3 py-3 transition hover:bg-[#19212c]"
          aria-expanded={showOpenTrades}
        >
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-[#60a5fa]" />

            <span className="text-sm font-semibold text-white">Open Trades</span>

            <span className="rounded-full bg-[#202a37] px-2 py-0.5 text-xs text-[#a0aaba]">
              {openTrades.length}
            </span>
          </div>

          {showOpenTrades ? (
            <ChevronUp size={17} className="text-[#8994a5]" />
          ) : (
            <ChevronDown size={17} className="text-[#8994a5]" />
          )}
        </button>

        {showOpenTrades && (
          <div className="border-t border-[#252e3a] p-3">
            <OpenTrades
              trades={openTrades}
              loading={tradesLoading}
              onTradeSelect={handleTradeSelect}
            />
          </div>
        )}
      </section>

      {/* Selected Trade Result */}
      {selectedResult && (
        <div className="min-w-0">
          <TradeResult trade={selectedResult} onClose={handleCloseResult} />
        </div>
      )}

      {/* Backend Connection Notice */}
      {!onTradeIntent && (
        <div className="rounded-lg border border-[#303b49] bg-[#19212c]/60 p-3">
          <p className="text-xs leading-relaxed text-[#8994a5]">
            Trading execution will become available when the backend trading service is connected.
          </p>
        </div>
      )}
    </aside>
  );
}

export default TradingPanel;
