import { Clock3, ChevronDown } from 'lucide-react';

const durationOptions = [
  { label: '30 Seconds', value: 30 },
  { label: '1 Minute', value: 60 },
  { label: '2 Minutes', value: 120 },
  { label: '3 Minutes', value: 180 },
  { label: '5 Minutes', value: 300 },
  { label: '10 Minutes', value: 600 },
  { label: '15 Minutes', value: 900 },
  { label: '30 Minutes', value: 1800 },
  { label: '1 Hour', value: 3600 },
];

function TradeDuration({ duration, onDurationChange }) {
  const selectedDuration =
    durationOptions.find((option) => option.value === Number(duration)) || durationOptions[3];

  return (
    <div className="space-y-3">
      {/* LABEL */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">Trade Duration</label>

        <Clock3 size={15} className="text-gray-500" />
      </div>

      {/* SELECT */}
      <div className="relative">
        <select
          value={selectedDuration.value}
          onChange={(event) => onDurationChange?.(Number(event.target.value))}
          className="w-full appearance-none rounded-xl border border-[#293442] bg-[#171f2a] px-4 py-3 pr-10 text-sm font-medium text-white outline-none transition hover:border-blue-500/50 focus:border-blue-500"
        >
          {durationOptions.map((option) => (
            <option key={option.value} value={option.value} className="bg-[#151d28] text-white">
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={17}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
      </div>

      {/* QUICK DURATION OPTIONS */}
      <div className="grid grid-cols-3 gap-2">
        {durationOptions.slice(0, 6).map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onDurationChange?.(option.value)}
            className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
              selectedDuration.value === option.value
                ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                : 'border-[#293442] bg-[#171f2a] text-gray-400 hover:border-gray-500 hover:text-white'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default TradeDuration;
