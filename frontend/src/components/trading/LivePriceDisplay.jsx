import { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown, Activity, Wifi, WifiOff } from 'lucide-react';

function LivePriceDisplay({
  price,
  previousPrice,
  asset = '—',
  currency = '',
  connected = false,
  loading = false,
}) {
  const [movement, setMovement] = useState('neutral');
  const previousPriceRef = useRef(null);

  useEffect(() => {
    if (price === null || price === undefined || price === '') {
      return;
    }

    const current = Number(price);

    if (!Number.isFinite(current)) return;

    const previous =
      previousPrice !== null && previousPrice !== undefined && previousPrice !== ''
        ? Number(previousPrice)
        : previousPriceRef.current;

    if (Number.isFinite(previous)) {
      if (current > previous) {
        setMovement('up');
      } else if (current < previous) {
        setMovement('down');
      }
    }

    previousPriceRef.current = current;
  }, [price, previousPrice]);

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

  const movementColor =
    movement === 'up' ? 'text-[#16c784]' : movement === 'down' ? 'text-[#ea3943]' : 'text-white';

  return (
    <div className="rounded-xl border border-[#252e3a] bg-[#121821] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-[#8994a5]">Simulated Market Price</p>

          <p className="mt-1 text-sm font-semibold text-white">{asset}</p>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            connected ? 'bg-[#16c784]/10 text-[#16c784]' : 'bg-[#ea3943]/10 text-[#ea3943]'
          }`}
        >
          {connected ? <Wifi size={12} /> : <WifiOff size={12} />}

          {connected ? 'CONNECTED' : 'DISCONNECTED'}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {loading ? (
            <div className="h-9 w-36 animate-pulse rounded bg-[#202a37]" />
          ) : (
            <p className={`truncate text-2xl font-bold ${movementColor}`}>
              {formatPrice(price)}
              {currency ? (
                <span className="ml-1 text-sm font-medium text-[#8994a5]">{currency}</span>
              ) : null}
            </p>
          )}

          <p className="mt-1 text-xs text-[#778395]">Latest simulated market price</p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            movement === 'up'
              ? 'bg-[#16c784]/10 text-[#16c784]'
              : movement === 'down'
                ? 'bg-[#ea3943]/10 text-[#ea3943]'
                : 'bg-[#202a37] text-[#8994a5]'
          }`}
        >
          {movement === 'up' ? (
            <TrendingUp size={21} />
          ) : movement === 'down' ? (
            <TrendingDown size={21} />
          ) : (
            <Activity size={21} />
          )}
        </div>
      </div>

      {!connected && (
        <p className="mt-3 border-t border-[#252e3a] pt-3 text-xs text-[#ea3943]">
          Waiting for market data connection.
        </p>
      )}
    </div>
  );
}

export default LivePriceDisplay;
