import { useState } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

import TradingChart from '../components/chart/TradingChart';
import TradingPanel from '../components/trading/TradingPanel';
import TimeframeSelector from '../components/chart/TimeframeSelector';
import ChartInfoBar from '../components/chart/ChartInfoBar';
import LivePriceDisplay from '../components/trading/LivePriceDisplay';
import MarketStatus from '../components/trading/MarketStatus';
import AssetSelector from '../components/trading/AssetSelector';

function TradingPage() {
  const [selectedAsset, setSelectedAsset] = useState('EUR/USD');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1m');

  // Backend integration will supply these values.
  const [marketData] = useState([]);
  const [accountBalance] = useState(null);
  const [openTrades] = useState([]);
  const [marketConnected] = useState(false);
  const [marketLoading] = useState(false);

  const handleTradeIntent = (tradeDetails) => {
    // The backend trade API will be connected here.
    console.log('Trade intent awaiting backend integration:', tradeDetails);
  };

  const handleRefresh = () => {
    // Market data refresh will be connected to the API.
    console.log('Market data refresh requested');
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] p-3 text-white sm:p-4 lg:p-5">
      {/* Page Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Trading Terminal</h1>

          <p className="mt-1 text-xs text-[#8994a5] sm:text-sm">
            Monitor market movements and manage your trades.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <MarketStatus status={marketConnected ? 'connected' : 'disconnected'} />

          <button
            type="button"
            onClick={handleRefresh}
            disabled={marketLoading}
            className="flex h-9 items-center gap-2 rounded-lg border border-[#303b49] bg-[#121821] px-3 text-xs text-[#a0aaba] transition hover:border-[#3b82f6] hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={14} className={marketLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Main Trading Layout */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Chart Section */}
        <main className="min-w-0 space-y-4">
          {/* Market Information */}
          <section className="rounded-xl border border-[#252e3a] bg-[#121821] p-3 sm:p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
              <div>
                <p className="mb-2 text-xs text-[#8994a5]">Selected Market</p>

                <AssetSelector
                  selectedAsset={selectedAsset}
                  onAssetChange={setSelectedAsset}
                  disabled={marketLoading}
                />
              </div>

              <LivePriceDisplay
                asset={selectedAsset}
                loading={marketLoading}
                connected={marketConnected}
              />
            </div>

            <div className="mt-4 border-t border-[#252e3a] pt-3">
              <ChartInfoBar asset={selectedAsset} loading={marketLoading} />
            </div>
          </section>

          {/* Timeframe Selector */}
          <section className="overflow-x-auto rounded-xl border border-[#252e3a] bg-[#121821] p-3">
            <TimeframeSelector
              value={selectedTimeframe}
              onChange={setSelectedTimeframe}
              disabled={marketLoading}
            />
          </section>

          {/* Candlestick Chart */}
          <div className="h-[480px] min-w-0 sm:h-[540px]">
            <TradingChart
              data={marketData}
              loading={marketLoading}
              asset={selectedAsset}
              timeframe={selectedTimeframe}
            />
          </div>

          {/* Market Data Information */}
          <section className="rounded-xl border border-[#252e3a] bg-[#121821] p-4">
            <div className="flex items-start gap-3">
              {marketConnected ? (
                <Wifi size={18} className="mt-0.5 text-[#16c784]" />
              ) : (
                <WifiOff size={18} className="mt-0.5 text-[#f0b90b]" />
              )}

              <div>
                <h3 className="text-sm font-semibold text-white">Market Data Connection</h3>

                <p className="mt-1 text-xs leading-relaxed text-[#8994a5]">
                  {marketConnected
                    ? 'Market connection established. Live market updates will appear when data is received.'
                    : 'Waiting for the backend market data connection. Chart prices and historical candles will appear when available.'}
                </p>
              </div>
            </div>
          </section>
        </main>

        {/* Trading Panel */}
        <div className="min-w-0 xl:sticky xl:top-[80px]">
          <TradingPanel
            balance={accountBalance}
            currency="USD"
            openTrades={openTrades}
            tradesLoading={false}
            submitting={false}
            onTradeIntent={handleTradeIntent}
          />
        </div>
      </div>
    </div>
  );
}

export default TradingPage;
