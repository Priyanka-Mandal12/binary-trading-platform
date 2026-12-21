import { Activity, TrendingDown, TrendingUp } from 'lucide-react';

function ChartInfoBar({
  asset = '—',
  candle,
  currentPrice,
  priceChange,
  currency = '',
  loading = false,
}) {
  const hasCandle = candle !== null && candle !== undefined;

  const formatPrice = (value) => {
    if (value === null || value === undefined || value === '') {
      return '—';
    }

    const number = Number(value);

    if (!Number.isFinite(number)) return '—';

    return number.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    });
  };

  const change = Number(priceChange);
  const hasChange =
    priceChange !== null &&
    priceChange !== undefined &&
    priceChange !== '' &&
    Number.isFinite(change);

  const isPositive = hasChange && change >= 0;

  const metrics = [
    { label: 'O', value: candle?.open },
    { label: 'H', value: candle?.high },
    { label: 'L', value: candle?.low },
    { label: 'C', value: candle?.close },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#252e3a] bg-[#121821] px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3b82f6]/10 text-[#60a5fa]">
          <Activity size={19} />
        </div>

        <div className="min-w-0">
          <p className="text-xs text-[#8994a5]">Selected Asset</p>
          <p className="truncate text-sm font-semibold text-white">{asset}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <p className="text-[10px] font-semibold text-[#778395]">{metric.label}</p>
            <p className="mt-1 text-xs font-medium text-[#d5dce5]">
              {hasCandle ? formatPrice(metric.value) : '—'}
            </p>
          </div>
        ))}
      </div>

      <div className="ml-auto text-right">
        <p className="text-xs text-[#8994a5]">Latest Price</p>

        {loading ? (
          <div className="mt-1 h-5 w-24 animate-pulse rounded bg-[#202a37]" />
        ) : (
          <p className="mt-1 text-base font-bold text-white">
            {formatPrice(currentPrice)}
            {currency ? ` ${currency}` : ''}
          </p>
        )}

        {hasChange && (
          <p
            className={`mt-1 flex items-center justify-end gap-1 text-xs font-medium ${
              isPositive ? 'text-[#16c784]' : 'text-[#ea3943]'
            }`}
          >
            {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {isPositive ? '+' : ''}
            {formatPrice(change)}
          </p>
        )}
      </div>
    </div>
  );
}

export default ChartInfoBar;
