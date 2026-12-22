import { useEffect, useRef, useState } from 'react';
import { Clock3, Timer } from 'lucide-react';

function TradeCountdown({ expiryAt, onExpire, label = 'Time to expiry' }) {
  const [now, setNow] = useState(() => Date.now());
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!expiryAt) return undefined;

    let hasExpired = false;

    const interval = setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);

      const expiryTime = new Date(expiryAt).getTime();

      if (
        Number.isFinite(expiryTime) &&
        expiryTime <= currentTime &&
        !hasExpired
      ) {
        hasExpired = true;
        onExpireRef.current?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiryAt]);

  const calculateRemaining = () => {
    if (!expiryAt) return null;

    const expiryTime = new Date(expiryAt).getTime();

    if (!Number.isFinite(expiryTime)) return null;

    return Math.max(0, Math.floor((expiryTime - now) / 1000));
  };

  const remaining = calculateRemaining();

  const formatTime = (seconds) => {
    if (seconds === null) return '--:--';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return [
        String(hours).padStart(2, '0'),
        String(minutes).padStart(2, '0'),
        String(secs).padStart(2, '0'),
      ].join(':');
    }

    return [String(minutes).padStart(2, '0'), String(secs).padStart(2, '0')].join(':');
  };

  const isExpired = remaining === 0;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#252e3a] bg-[#19212c] p-3">
      <div className="flex items-center gap-2">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
            isExpired ? 'bg-[#ea3943]/10 text-[#ea3943]' : 'bg-[#3b82f6]/10 text-[#60a5fa]'
          }`}
        >
          {isExpired ? <Clock3 size={18} /> : <Timer size={18} />}
        </div>

        <div>
          <p className="text-xs text-[#8994a5]">{label}</p>
          <p className="mt-1 text-xs font-medium text-white">
            {isExpired ? 'Expired' : 'Remaining'}
          </p>
        </div>
      </div>

      <p
        className={`font-mono text-xl font-bold tabular-nums ${
          isExpired ? 'text-[#ea3943]' : 'text-white'
        }`}
      >
        {formatTime(remaining)}
      </p>
    </div>
  );
}

export default TradeCountdown;
