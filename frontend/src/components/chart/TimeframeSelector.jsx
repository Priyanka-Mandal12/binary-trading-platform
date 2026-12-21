import { Clock3 } from 'lucide-react';

const DEFAULT_TIMEFRAMES = [
  { label: '5s', value: '5s' },
  { label: '15s', value: '15s' },
  { label: '30s', value: '30s' },
  { label: '1m', value: '1m' },
  { label: '5m', value: '5m' },
  { label: '15m', value: '15m' },
  { label: '30m', value: '30m' },
  { label: '1h', value: '1h' },
  { label: '4h', value: '4h' },
  { label: '1D', value: '1d' },
];

function TimeframeSelector({
  value = '1m',
  onChange,
  timeframes = DEFAULT_TIMEFRAMES,
  disabled = false,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#252e3a] bg-[#121821] p-3">
      <div className="mr-1 flex items-center gap-2 text-[#8994a5]">
        <Clock3 size={16} />
        <span className="text-xs font-medium">Timeframe</span>
      </div>

      {timeframes.map((timeframe) => {
        const isActive = value === timeframe.value;

        return (
          <button
            key={timeframe.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange?.(timeframe.value)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              isActive
                ? 'bg-[#3b82f6] text-white shadow-sm shadow-blue-500/20'
                : 'text-[#8994a5] hover:bg-[#202a37] hover:text-white'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {timeframe.label}
          </button>
        );
      })}
    </div>
  );
}

export default TimeframeSelector;
