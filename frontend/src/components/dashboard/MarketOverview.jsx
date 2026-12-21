import { Activity, TrendingUp, TrendingDown } from 'lucide-react';

function MarketOverview({ markets = [], loading = false, onSelectMarket }) {
  return (
    <div className="rounded-xl border border-[#252e3a] bg-[#121821]">
      <div className="flex items-center justify-between border-b border-[#252e3a] p-5">
        <div>
          <h3 className="text-sm font-semibold text-white">Market Overview</h3>
          <p className="mt-1 text-xs text-gray-500">Current market prices and movements</p>
        </div>

        <Activity size={19} className="text-blue-400" />
      </div>

      {loading ? (
        <div className="space-y-4 p-5">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-12 animate-pulse rounded-lg bg-[#202a37]" />
          ))}
        </div>
      ) : markets.length === 0 ? (
        <div className="p-8 text-center">
          <Activity size={28} className="mx-auto mb-3 text-gray-600" />
          <p className="text-sm text-gray-400">No market data available</p>
          <p className="mt-1 text-xs text-gray-600">
            Market information will appear when data is received.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#252e3a]">
          {markets.map((market) => {
            const change = Number(market.changePercentage);
            const isPositive = Number.isFinite(change) && change >= 0;

            return (
              <button
                key={market.symbol}
                type="button"
                onClick={() => onSelectMarket?.(market)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#19212c]"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{market.symbol}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {market.name || market.category || 'Market'}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-medium text-white">{market.price ?? '--'}</p>

                  <p
                    className={`mt-1 flex items-center justify-end gap-1 text-xs ${
                      isPositive ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {Number.isFinite(change) ? `${change.toFixed(2)}%` : '--'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MarketOverview;
