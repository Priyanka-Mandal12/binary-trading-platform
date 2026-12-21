import { useDispatch, useSelector } from 'react-redux';
import { Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { setSelectedAsset as setSelectedAssetAction } from '../store/slices/tradingSlice';

import AccountSummary from '../components/dashboard/AccountSummary';
import MarketOverview from '../components/dashboard/MarketOverview';
import MarketStats from '../components/dashboard/MarketStats';

import TradeStatistics from '../components/history/TradeStatistics';
import TradeHistoryTable from '../components/history/TradeHistoryTable';

function DashboardPage() {
  const dispatch = useDispatch();

  const openTrades = useSelector((state) => state.trading.openTrades);

  const completedTrades = useSelector((state) => state.trading.completedTrades);

  const winningTrades = completedTrades.filter((trade) => trade.result === 'WIN');

  const losingTrades = completedTrades.filter((trade) => trade.result === 'LOSS');

  const totalTrades = openTrades.length + completedTrades.length;

  const settledTrades = winningTrades.length + losingTrades.length;

  const winRate =
    settledTrades > 0 ? Number(((winningTrades.length / settledTrades) * 100).toFixed(2)) : null;

  const validProfitLoss = completedTrades
    .filter(
      (trade) =>
        trade.profitLoss !== null && trade.profitLoss !== undefined && trade.profitLoss !== ''
    )
    .map((trade) => Number(trade.profitLoss))
    .filter((value) => Number.isFinite(value));

  const totalProfitLoss =
    validProfitLoss.length > 0
      ? Number(validProfitLoss.reduce((total, value) => total + value, 0).toFixed(2))
      : null;

  const statistics = {
    totalTrades,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    winRate,
    totalProfitLoss,
  };

  // Account information remains unavailable until backend integration.
  const account = {
    balance: null,
    equity: null,
    currency: 'USD',
    profitLoss: null,
  };

  const recentTrades = completedTrades.slice(0, 5);
  const markets = [];
  const loading = false;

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
              totalTrades > 0 ? 'bg-emerald-400' : 'bg-[#f0b90b]'
            }`}
          />

          <span className="text-xs text-[#a0aaba]">
            {totalTrades > 0 ? 'Demo activity available' : 'No trading activity yet'}
          </span>
        </div>
      </header>

      {/* Account Summary */}
      <section>
        <div className="mb-3">
          <h2 className="text-base font-semibold">Account Overview</h2>

          <p className="mt-1 text-xs text-[#8994a5]">
            Account balance and equity will be available after backend integration.
          </p>
        </div>

        <AccountSummary
          balance={account.balance}
          equity={account.equity}
          currency={account.currency}
          profitLoss={account.profitLoss}
          loading={loading}
        />
      </section>

      {/* Trading Statistics */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold">Trading Performance</h2>

          <p className="mt-1 text-xs text-[#8994a5]">
            Statistics calculated from your demo trading activity.
          </p>
        </div>

        <MarketStats
          totalTrades={statistics.totalTrades}
          winningTrades={statistics.winningTrades}
          losingTrades={statistics.losingTrades}
          winRate={statistics.winRate}
          totalProfitLoss={statistics.totalProfitLoss}
          currency={account.currency}
          loading={loading}
        />

        <TradeStatistics statistics={statistics} loading={loading} currency={account.currency} />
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
            Go to Trading →
          </Link>
        </div>

        {openTrades.length > 0 ? (
          <div className="space-y-3">
            {openTrades.map((trade) => (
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

                  <span className="text-[#8994a5]">Demo trade · Open</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#303b49] bg-[#121821] p-6 text-center">
            <p className="text-sm text-[#8994a5]">No open trades at the moment.</p>
          </div>
        )}
      </section>

      {/* Market Overview */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold">Market Overview</h2>

          <p className="mt-1 text-xs text-[#8994a5]">Monitor available trading instruments.</p>
        </div>

        <MarketOverview markets={markets} loading={loading} onSelectMarket={handleSelectMarket} />
      </section>

      {/* Recent Trading Activity */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Recent Trading Activity</h2>

            <p className="mt-1 text-xs text-[#8994a5]">Your latest completed demo trades.</p>
          </div>

          <Link
            to="/history"
            className="text-xs font-medium text-[#60a5fa] transition hover:text-blue-400"
          >
            View all →
          </Link>
        </div>

        <TradeHistoryTable
          trades={recentTrades}
          loading={loading}
          page={1}
          totalPages={1}
          currency={account.currency}
        />

        {recentTrades.length === 0 && (
          <p className="text-center text-xs text-[#8994a5]">Completed trades will appear here.</p>
        )}
      </section>

      {/* Demo Data Notice */}
      <div className="rounded-xl border border-[#303b49] bg-[#121821] p-4">
        <div className="flex items-start gap-3">
          <Clock3 size={18} className="mt-0.5 shrink-0 text-[#f0b90b]" />

          <div>
            <h3 className="text-sm font-semibold text-white">Demo trading data</h3>

            <p className="mt-1 text-xs leading-relaxed text-[#8994a5]">
              Trading statistics and activity on this dashboard are calculated from simulated
              trades. Account balance, equity, and real trading information will be connected when
              the backend APIs are available.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
