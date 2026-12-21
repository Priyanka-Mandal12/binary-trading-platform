import { Activity, TrendingUp, TrendingDown, Target, Wallet, BarChart3 } from 'lucide-react';

function TradeStatistics({ statistics = {}, loading = false, currency = 'USD' }) {
  const { totalTrades, winningTrades, losingTrades, winRate, totalProfitLoss } = statistics;

  const formatNumber = (value, suffix = '') => {
    if (value === null || value === undefined || value === '') {
      return '—';
    }

    const number = Number(value);

    if (!Number.isFinite(number)) return '—';

    return `${number.toLocaleString(undefined, {
      maximumFractionDigits: 2,
    })}${suffix}`;
  };

  const profit = Number(totalProfitLoss);

  const cards = [
    {
      label: 'Total Trades',
      value: formatNumber(totalTrades),
      icon: Activity,
      color: 'text-[#60a5fa]',
      background: 'bg-[#3b82f6]/10',
    },
    {
      label: 'Winning Trades',
      value: formatNumber(winningTrades),
      icon: TrendingUp,
      color: 'text-[#16c784]',
      background: 'bg-[#16c784]/10',
    },
    {
      label: 'Losing Trades',
      value: formatNumber(losingTrades),
      icon: TrendingDown,
      color: 'text-[#ea3943]',
      background: 'bg-[#ea3943]/10',
    },
    {
      label: 'Win Rate',
      value: formatNumber(winRate, '%'),
      icon: Target,
      color: 'text-[#a78bfa]',
      background: 'bg-[#8b5cf6]/10',
    },
    {
      label: 'Total Profit / Loss',
      value:
        totalProfitLoss === null || totalProfitLoss === undefined || totalProfitLoss === ''
          ? '—'
          : `${profit > 0 ? '+' : ''}${formatNumber(profit)} ${currency}`,
      icon: Wallet,
      color: Number.isFinite(profit)
        ? profit > 0
          ? 'text-[#16c784]'
          : profit < 0
            ? 'text-[#ea3943]'
            : 'text-white'
        : 'text-[#a0aaba]',
      background: Number.isFinite(profit) && profit >= 0 ? 'bg-[#16c784]/10' : 'bg-[#ea3943]/10',
    },
    {
      label: 'Performance Overview',
      value: totalTrades !== undefined ? `${formatNumber(totalTrades)} Trades` : '—',
      icon: BarChart3,
      color: 'text-[#f0b90b]',
      background: 'bg-[#f0b90b]/10',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="rounded-xl border border-[#252e3a] bg-[#121821] p-4 transition hover:border-[#3b82f6]/40"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#8994a5]">{card.label}</p>

              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.background} ${card.color}`}
              >
                <Icon size={18} />
              </div>
            </div>

            {loading ? (
              <div className="mt-4 h-7 w-28 animate-pulse rounded bg-[#202a37]" />
            ) : (
              <p className={`mt-4 truncate text-2xl font-bold ${card.color}`}>{card.value}</p>
            )}
          </div>
        );
      })}
    </section>
  );
}

export default TradeStatistics;
