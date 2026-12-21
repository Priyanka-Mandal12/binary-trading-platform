import { Activity, TrendingUp, TrendingDown, BarChart3, Target } from 'lucide-react';

function MarketStats({
  totalTrades = null,
  winningTrades = null,
  losingTrades = null,
  winRate = null,
  totalProfitLoss = null,
  currency = 'USD',
  loading = false,
}) {
  const stats = [
    {
      label: 'Total Trades',
      value: totalTrades,
      icon: Activity,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      label: 'Winning Trades',
      value: winningTrades,
      icon: TrendingUp,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      label: 'Losing Trades',
      value: losingTrades,
      icon: TrendingDown,
      color: 'text-red-400',
      bg: 'bg-red-500/10',
    },
    {
      label: 'Win Rate',
      value: winRate === null || winRate === undefined ? null : `${Number(winRate).toFixed(2)}%`,
      icon: Target,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
    },
    {
      label: 'Total Profit / Loss',
      value:
        totalProfitLoss === null || totalProfitLoss === undefined
          ? null
          : `${currency} ${Number(totalProfitLoss).toFixed(2)}`,
      icon: BarChart3,
      color: Number(totalProfitLoss) >= 0 ? 'text-emerald-400' : 'text-red-400',
      bg: 'bg-gray-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div key={stat.label} className="rounded-xl border border-[#252e3a] bg-[#121821] p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs text-gray-500">{stat.label}</p>

              <div className={`rounded-lg p-2 ${stat.bg} ${stat.color}`}>
                <Icon size={17} />
              </div>
            </div>

            <p className="text-xl font-bold text-white">
              {loading ? (
                <span className="inline-block h-6 w-20 animate-pulse rounded bg-[#202a37]" />
              ) : stat.value === null || stat.value === undefined ? (
                '--'
              ) : (
                stat.value
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default MarketStats;
