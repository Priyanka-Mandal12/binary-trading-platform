import { Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';

import AccountSummary from '../components/dashboard/AccountSummary';
import MarketOverview from '../components/dashboard/MarketOverview';
import MarketStats from '../components/dashboard/MarketStats';

import TradeStatistics from '../components/history/TradeStatistics';
import TradeHistoryTable from '../components/history/TradeHistoryTable';

function DashboardPage() {
  // Temporary empty values until backend APIs are connected.
  const account = {
    balance: null,
    equity: null,
    currency: 'USD',
    profitLoss: null,
  };

  const statistics = {
    totalTrades: null,
    winningTrades: null,
    losingTrades: null,
    winRate: null,
    totalProfitLoss: null,
  };

  const recentTrades = [];
  const markets = [];

  const loading = false;

  return (
    <div className="min-h-screen space-y-6 bg-[#0b0e14] p-4 text-white sm:p-6 lg:p-7">
      {/* Dashboard Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>

          <p className="mt-1 text-sm text-[#8994a5]">Welcome to your trading overview.</p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#252e3a] bg-[#121821] px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#f0b90b]" />
          <span className="text-xs text-[#a0aaba]">Awaiting account data</span>
        </div>
      </header>

      {/* Account Summary */}
      <section>
        <div className="mb-3">
          <h2 className="text-base font-semibold">Account Overview</h2>

          <p className="mt-1 text-xs text-[#8994a5]">Your current account information.</p>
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

          <p className="mt-1 text-xs text-[#8994a5]">A summary of your trading results.</p>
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

      {/* Market Overview */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold">Market Overview</h2>

          <p className="mt-1 text-xs text-[#8994a5]">Monitor available trading instruments.</p>
        </div>

        <MarketOverview
          markets={markets}
          loading={loading}
          onSelectMarket={(market) => {
            // Market selection will be connected to TradingContext.
            console.log('Selected market:', market.symbol);
          }}
        />
      </section>

      {/* Recent Trading Activity */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Recent Trading Activity</h2>

            <p className="mt-1 text-xs text-[#8994a5]">Your latest trading transactions.</p>
          </div>

          <Link
            to="/history"
            className="text-xs font-medium text-[#60a5fa] transition hover:text-blue-400"
          >
            View all →
          </Link>
        </div>

        <TradeHistoryTable trades={recentTrades} loading={loading} page={1} totalPages={1} />
      </section>

      {/* Account Synchronization Notice */}
      <div className="rounded-xl border border-[#303b49] bg-[#121821] p-4">
        <div className="flex items-start gap-3">
          <Clock3 size={18} className="mt-0.5 text-[#f0b90b]" />

          <div>
            <h3 className="text-sm font-semibold text-white">Account synchronization</h3>

            <p className="mt-1 text-xs leading-relaxed text-[#8994a5]">
              Account balance, statistics, market information, and trading activity will
              automatically populate once the backend APIs are connected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
