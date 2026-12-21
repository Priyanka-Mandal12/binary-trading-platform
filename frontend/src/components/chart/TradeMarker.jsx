import { ArrowDown, ArrowUp } from 'lucide-react';

function TradeMarker({ direction, price, time, result, className = '' }) {
  const isBuy = direction?.toUpperCase() === 'BUY';
  const isWin = result?.toUpperCase() === 'WIN';

  return (
    <div
      className={`
        inline-flex items-center gap-2 rounded-md
        border px-2.5 py-1.5 text-xs
        ${isBuy ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-red-500/30 bg-red-500/10'}
        ${className}
      `}
    >
      {isBuy ? (
        <ArrowUp size={14} className="text-emerald-400" />
      ) : (
        <ArrowDown size={14} className="text-red-400" />
      )}

      <span className={isBuy ? 'text-emerald-400' : 'text-red-400'}>{isBuy ? 'BUY' : 'SELL'}</span>

      {price !== undefined && <span className="font-medium text-gray-200">{price}</span>}

      {time && <span className="text-gray-500">{time}</span>}

      {result && <span className={isWin ? 'text-emerald-400' : 'text-red-400'}>{result}</span>}
    </div>
  );
}

export default TradeMarker;
