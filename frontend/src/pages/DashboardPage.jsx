import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { setSelectedAsset as setSelectedAssetAction, fetchOpenTrades } from '../store/slices/tradingSlice';
import { fetchMarketAssets, updateMarketPrice } from '../store/slices/marketSlice';

import useAccountBalance from '../hooks/useAccountBalance';
import useMarketSocket from '../hooks/useMarketSocket';
import useTradeHistory from '../hooks/useTradeHistory';

import marketService from '../services/marketService';
import tradeService from '../services/tradeService';

import { SOCKET_EVENTS } from '../constants/backendContract';

import AccountSummary from '../components/dashboard/AccountSummary';
import MarketOverview from '../components/dashboard/MarketOverview';
import TradeStatistics from '../components/history/TradeStatistics';
import TradeHistoryTable from '../components/history/TradeHistoryTable';

const normalizeAsset = (asset) =>
  String(asset || '').replace(/[\x2f\s_-]/g, '').toUpperCase();

function DashboardPage() {
  const dispatch = useDispatch();

  const { balance, currency, loading: accountLoading, error: accountError } =
    useAccountBalance();

  const { socket } = useMarketSocket();

  const assets = useSelector((state) => state.market.assets);
  const prices = useSelector((state) => state.market.prices);
  const marketLoading = useSelector((state) => state.market.assetsLoading);

  const remoteOpenTrades = useSelector((state) => state.trading.remoteOpenTrades);
  const openTradesLoading = useSelector((state) => state.trading.openTradesLoading);
  const openTradesError = useSelector((state) => state.trading.openTradesError);

  const {
    trades: historyTrades,
    loading: historyLoading,
    error: historyError,
    refreshHistory,
  } = useTradeHistory();

  const [statistics, setStatistics] = useState(null);
  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [statisticsError, setStatisticsError] = useState(null);

  useEffect(() => {
    dispatch(fetchMarketAssets());
    dispatch(fetchOpenTrades());
  }, [dispatch]);

  const loadStatistics = useCallback(async () => {
    setStatisticsLoading(true);
    setStatisticsError(null);

    try {
      const response = await tradeService.getTradeStatistics();

      setStatistics({
        totalTrades: Number(response.totalTrades ?? 0),
        winningTrades: Number(response.wins ?? 0),
        losingTrades: Number(response.losses ?? 0),
        winRate: Number(response.winRate ?? 0),
        totalProfitLoss: Number(response.totalProfit ?? 0),
      });
    } catch (error) {
      setStatisticsError(
        error.response?.data?.message ||
          error.message ||
          'Unable to load trading statistics.'
      );
    } finally {
      setStatisticsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  // Load an initial simulated market price for each available instrument.
  useEffect(() => {
    let cancelled = false;

    const loadInitialPrices = async () => {
      if (!assets.length) return;

      await Promise.all(
        assets.map(async (market) => {
          try {
            const response = await marketService.getLatestPrice(market.symbol);

            if (cancelled || !response) return;

            dispatch(
              updateMarketPrice({
                asset: market.symbol,
                price: response.price,
                timestamp: response.timestamp,
              })
            );
          } catch (error) {
            console.error(`Unable to load price for ${market.symbol}:`, error);
          }
        })
      );
    };

    loadInitialPrices();

    return () => {
      cancelled = true;
    };
  }, [assets, dispatch]);

  // Keep market prices synchronized with the existing shared socket.
  useEffect(() => {
    if (!socket) return undefined;

    const handlePriceUpdate = (data) => {
      if (!data?.asset || !Number.isFinite(Number(data.price))) return;

      const matchingAsset = assets.find(
        (market) => normalizeAsset(market.symbol) === normalizeAsset(data.asset)
      );

      if (!matchingAsset) return;

      dispatch(
        updateMarketPrice({
          asset: matchingAsset.symbol,
          price: data.price,
          timestamp: data.timestamp ?? Date.now(),
        })
      );
    };

    const handleTradeSettled = () => {
      dispatch(fetchOpenTrades());
      refreshHistory();
      loadStatistics();
    };

    socket.on(SOCKET_EVENTS.MARKET_PRICE, handlePriceUpdate);
    socket.on(SOCKET_EVENTS.TRADE_SETTLED, handleTradeSettled);

    return () => {
      socket.off(SOCKET_EVENTS.MARKET_PRICE, handlePriceUpdate);
      socket.off(SOCKET_EVENTS.TRADE_SETTLED, handleTradeSettled);
    };
  }, [socket, assets, dispatch, refreshHistory, loadStatistics]);

  const account = {
    balance,
    equity: balance,
    currency: currency || 'USD',
    profitLoss: statistics?.totalProfitLoss ?? null,
  };

  const dashboardStatistics = statistics || {
    totalTrades: null,
    winningTrades: null,
    losingTrades: null,
    winRate: null,
    totalProfitLoss: null,
  };

  const recentTrades = historyTrades.slice(0, 5);

  const markets = assets.map((market) => {
    const marketPrice = prices[market.symbol];
    const currentPrice = marketPrice?.price;
    const previousPrice = marketPrice?.previousPrice;

    const changePercentage =
      currentPrice !== null &&
      currentPrice !== undefined &&
      Number.isFinite(Number(currentPrice)) &&
      previousPrice !== null &&
      previousPrice !== undefined &&
      Number(previousPrice) !== 0
        ? ((Number(currentPrice) - Number(previousPrice)) / Number(previousPrice)) * 100
        : undefined;

    return {
      ...market,
      price:
        currentPrice !== null && currentPrice !== undefined
          ? Number(currentPrice).toFixed(market.precision ?? 5)
          : '--',
      changePercentage,
    };
  });


  const handleSelectMarket = (market) => {
    if (market?.symbol) {
      dispatch(setSelectedAssetAction(market.symbol));
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#0b0e14] p-4 text-white sm:p-6 lg:p-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-[#8994a5]">Welcome to your trading overview.</p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#252e3a] bg-[#121821] px-3 py-2">
          <span
            className={`h-2 w-2 rounded-full ${
              remoteOpenTrades.length + recentTrades.length > 0
                ? 'bg-emerald-400'
                : 'bg-[#f0b90b]'
            }`}
          />
          <span className="text-xs text-[#a0aaba]">
            {remoteOpenTrades.length + recentTrades.length > 0
              ? 'Demo activity available'
              : 'No trading activity yet'}
          </span>
        </div>
      </header>

      {/* Account Summary */}
      <section>
        <div className="mb-3">
          <h2 className="text-base font-semibold">Account Overview</h2>
          <p className="mt-1 text-xs text-[#8994a5]">
            Your current virtual demo account balance and performance.
          </p>
        </div>

        <AccountSummary
          balance={account.balance}
          equity={account.equity}
          currency={account.currency}
          profitLoss={account.profitLoss}
          loading={accountLoading || statisticsLoading}
        />

        {accountError && (
          <p className="mt-2 text-xs text-red-400">{accountError}</p>
        )}
      </section>

      {/* Trading Statistics */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold">Trading Performance</h2>
          <p className="mt-1 text-xs text-[#8994a5]">
            Statistics calculated from settled backend demo trades.
          </p>
        </div>

        <TradeStatistics
          statistics={dashboardStatistics}
          loading={statisticsLoading}
          currency={account.currency}
        />

        {statisticsError && (
          <p className="text-xs text-red-400">{statisticsError}</p>
        )}
      </section>

      {/* Open Trades */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Open Trades</h2>
            <p className="mt-1 text-xs text-[#8994a5]">
              Trades currently waiting for simulated expiry.
            </p>
          </div>

          <Link
            to="/"
            className="text-xs font-medium text-[#60a5fa] transition hover:text-blue-400"
          >
            Go to Trading â†’
          </Link>
        </div>

        {openTradesError && (
          <p className="text-xs text-red-400">{openTradesError}</p>
        )}

        {remoteOpenTrades.length > 0 ? (
          <div className="space-y-3">
            {remoteOpenTrades.map((trade) => (
              <div key={trade.id} className="rounded-xl border border-[#252e3a] bg-[#121821] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">{trade.asset}</h3>
                    <p className="mt-1 text-xs text-[#8994a5]">
                      Investment: {account.currency} {Number(trade.amount).toFixed(2)}
                    </p>
                  </div>

                  <span
                    className={`rounded-md px-3 py-1 text-xs font-bold ${
                      trade.direction === 'BUY'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}
                  >
                    {trade.direction}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-[#252e3a] pt-3 text-xs">
                  <span className="text-[#8994a5]">Entry price: {trade.entryPrice}</span>
                  <span className="text-[#8994a5]">Demo trade Â· Open</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#303b49] bg-[#121821] p-6 text-center">
            <p className="text-sm text-[#8994a5]">
              {openTradesLoading ? 'Loading open trades...' : 'No open trades at the moment.'}
            </p>
          </div>
        )}
      </section>

      {/* Market Overview */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold">Market Overview</h2>
          <p className="mt-1 text-xs text-[#8994a5]">
            Monitor available simulated trading instruments.
          </p>
        </div>

        <MarketOverview
          markets={markets}
          loading={marketLoading}
          onSelectMarket={handleSelectMarket}
        />
      </section>

      {/* Recent Trading Activity */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Recent Trading Activity</h2>
            <p className="mt-1 text-xs text-[#8994a5]">
              Your latest completed demo trades.
            </p>
          </div>

          <Link
            to="/history"
            className="text-xs font-medium text-[#60a5fa] transition hover:text-blue-400"
          >
            View all â†’
          </Link>
        </div>

        <TradeHistoryTable
          trades={recentTrades}
          loading={historyLoading}
          page={1}
          totalPages={1}
          currency={account.currency}
        />

        {historyError && (
          <p className="text-xs text-red-400">{historyError}</p>
        )}
      </section>

      {/* Demo Data Notice */}
      <div className="rounded-xl border border-[#303b49] bg-[#121821] p-4">
        <div className="flex items-start gap-3">
          <Clock3 size={18} className="mt-0.5 shrink-0 text-[#f0b90b]" />

          <div>
            <h3 className="text-sm font-semibold text-white">Demo trading data</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#8994a5]">
              All prices and trading activity shown here use simulated demonstration data.
              The account balance is virtual and does not represent real funds or live market data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;

