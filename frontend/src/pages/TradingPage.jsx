import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

import TradingChart from '../components/chart/TradingChart';
import TradingPanel from '../components/trading/TradingPanel';
import OpenTrades from '../components/trading/OpenTrades';
import TradeResult from '../components/trading/TradeResult';
import TimeframeSelector from '../components/chart/TimeframeSelector';
import ChartInfoBar from '../components/chart/ChartInfoBar';
import LivePriceDisplay from '../components/trading/LivePriceDisplay';
import MarketStatus from '../components/trading/MarketStatus';
import AssetSelector from '../components/trading/AssetSelector';

import useMarketData from '../hooks/useMarketData';
import useLivePrice from '../hooks/useLivePrice';
import useMarketAssets from '../hooks/useMarketAssets';
import useAccountBalance from '../hooks/useAccountBalance';
import useOpenTrades from '../hooks/useOpenTrades';
import { fetchExposureSnapshot } from '../store/slices/exposureSlice';

import {
  setSelectedAsset as setSelectedAssetAction,
  setSelectedTimeframe as setSelectedTimeframeAction,
  executeTradeRequest,
  clearTradeResult,
  selectTradeMarkers,
} from '../store/slices/tradingSlice';

function TradingPage() {
  const dispatch = useDispatch();

  const selectedAsset = useSelector((state) => state.trading.selectedAsset);
  const exposureSnapshot = useSelector((state) => state.exposure.snapshot);

  useEffect(() => {
    dispatch(fetchExposureSnapshot());
  }, [dispatch]);

  const payoutPercentage = exposureSnapshot?.payoutRate != null
    ? Number(exposureSnapshot.payoutRate) * 100
    : undefined;

  const selectedTimeframe = useSelector((state) => state.trading.selectedTimeframe);

  const openTrades = useSelector((state) => state.trading.remoteOpenTrades);
  const executionLoading = useSelector((state) => state.trading.executionLoading);
  const latestSettledTrade = useSelector((state) => state.trading.latestSettledTrade);

  const tradeMarkers = useSelector(selectTradeMarkers);

  const setSelectedAsset = (value) => dispatch(setSelectedAssetAction(value));

  const setSelectedTimeframe = (value) => dispatch(setSelectedTimeframeAction(value));


  const {
    candles,
    loading: marketLoading,
    error: marketError,
    refreshCandles,
  } = useMarketData(selectedAsset, selectedTimeframe);

  const { assets: marketAssets } = useMarketAssets();
  const liveMarket = useLivePrice(selectedAsset);
  const { balance: accountBalance, currency: accountCurrency, refreshBalance } = useAccountBalance();
  const { trades: backendOpenTrades, loading: backendTradesLoading, error: backendTradesError, refreshTrades } = useOpenTrades();
  const marketConnected = liveMarket.connected;

  // Submit trade execution to the backend.
  const handleTradeIntent = async (tradeDetails) => {
    const result = await dispatch(executeTradeRequest(tradeDetails)).unwrap();

    await Promise.all([
      refreshTrades(),
      refreshBalance(),
    ]);

    return result;
  };
  const handleRefresh = () => {
    refreshCandles();
  };


  return (
    <div className="min-h-screen bg-[#0b0e14] p-3 text-white sm:p-4 lg:p-5">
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

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <main className="min-w-0 space-y-4">
          {/* Market Information */}
          <section className="rounded-xl border border-[#252e3a] bg-[#121821] p-3 sm:p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
              <div>
                <p className="mb-2 text-xs text-[#8994a5]">Selected Market</p>

                <AssetSelector
                  selectedAsset={selectedAsset}
                  onAssetChange={setSelectedAsset}
                  assets={marketAssets}
                  disabled={marketLoading}
                />
              </div>

              <LivePriceDisplay
                asset={selectedAsset}
                price={liveMarket.price}
                previousPrice={liveMarket.previousPrice}
                loading={liveMarket.loading}
                connected={marketConnected}
              />
            </div>

            <div className="mt-4 border-t border-[#252e3a] pt-3">
              <ChartInfoBar
                asset={selectedAsset}
                candle={candles.length > 0 ? candles[candles.length - 1] : null}
                currentPrice={liveMarket.price}
                priceChange={
                  liveMarket.price != null && liveMarket.previousPrice != null
                    ? liveMarket.price - liveMarket.previousPrice
                    : null
                }
                loading={marketLoading || liveMarket.loading}
              />
            </div>
          </section>

          {/* Chart Timeframes */}
          <section className="overflow-x-auto rounded-xl border border-[#252e3a] bg-[#121821] p-3">
            <TimeframeSelector
              value={selectedTimeframe}
              onChange={setSelectedTimeframe}
              disabled={marketLoading}
            />
          </section>

          {/* Market Error */}
          {marketError && (
            <div className="rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 p-3">
              <p className="text-sm font-medium text-[#f87171]">Unable to load market data</p>

              <p className="mt-1 text-xs text-[#fca5a5]">{marketError}</p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-2 text-xs font-medium text-[#60a5fa] hover:underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* Main Chart */}
          <div className="h-[480px] min-w-0 sm:h-[540px]">
            <TradingChart
              data={candles}
              loading={marketLoading}
              asset={selectedAsset}
              timeframe={selectedTimeframe}
              tradeMarkers={tradeMarkers}
            />
          </div>

          {/* Open Trades Below Chart */}
          <section className="min-w-0 space-y-4 rounded-xl border border-[#252e3a] bg-[#121821] p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">Open Trades</h2>

                <p className="mt-1 text-xs text-[#8994a5]">
                  Demo trades remain simulated. Backend positions: {backendTradesLoading ? 'Loading...' : backendTradesError ? 'Unavailable' : backendOpenTrades.length}.
                </p>
              </div>

              <span className="rounded-full border border-[#3b82f6]/20 bg-[#3b82f6]/10 px-3 py-1 text-xs font-semibold text-[#60a5fa]">
                {openTrades.length} Active
              </span>
            </div>

            <OpenTrades
              trades={openTrades}
              loading={backendTradesLoading}

            />
          </section>

          {/* Latest Completed Result */}
          {latestSettledTrade && (
            <div className="min-w-0">
              <TradeResult
                trade={latestSettledTrade}
                onClose={() => dispatch(clearTradeResult())}
              />
            </div>
          )}

          {/* Market Connection */}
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
                    ? 'Demo market connection established. Simulated price updates will appear when data is received.'
                    : marketError
                      ? 'The market data API could not provide historical candles. Check the backend connection.'
                      : marketLoading
                        ? 'Loading historical market candles...'
                        : candles.length > 0
                          ? 'Synthetic demo market candles loaded. These are not live prices.'
                          : 'Waiting for market data.'}
                </p>
              </div>
            </div>
          </section>

          {/* Demo Disclaimer */}
          <div className="rounded-lg border border-[#f0b90b]/20 bg-[#f0b90b]/5 p-3">
            <p className="text-xs leading-relaxed text-[#d6b65c]">
              Demo mode: trades and settlement results are simulated. They do not represent real
              market execution or actual financial outcomes.
            </p>
          </div>
        </main>

        {/* Right-Side Trading Controls Only */}
        <div className="min-w-0 xl:sticky xl:top-[80px]">
          <TradingPanel
            balance={accountBalance}
            currency={accountCurrency}
            payoutPercentage={payoutPercentage}
            openTrades={openTrades}
            tradesLoading={false}
            submitting={executionLoading}
            selectedAsset={selectedAsset}
            onAssetChange={setSelectedAsset}
                  assets={marketAssets}
            onTradeIntent={handleTradeIntent}

            showOpenTrades={false}
          />
        </div>
      </div>
    </div>
  );
}

export default TradingPage;




