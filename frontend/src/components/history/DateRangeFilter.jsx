import { CalendarDays, RotateCcw } from 'lucide-react';

function DateRangeFilter({
  startDate = '',
  endDate = '',
  onStartDateChange,
  onEndDateChange,
  onReset,
}) {
  const inputClass =
    'w-full rounded-lg border border-[#303b49] bg-[#19212c] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#3b82f6]';

  return (
    <section className="rounded-xl border border-[#252e3a] bg-[#121821] p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays size={17} className="text-[#60a5fa]" />
          <h3 className="text-sm font-semibold text-white">Date Range</h3>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-medium text-[#8994a5] transition hover:text-white"
        >
          <RotateCcw size={13} />
          Clear dates
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="trade-start-date" className="mb-1.5 block text-xs text-[#8994a5]">
            From
          </label>

          <input
            id="trade-start-date"
            type="date"
            value={startDate}
            max={endDate || undefined}
            onChange={(event) => onStartDateChange?.(event.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="trade-end-date" className="mb-1.5 block text-xs text-[#8994a5]">
            To
          </label>

          <input
            id="trade-end-date"
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(event) => onEndDateChange?.(event.target.value)}
            className={inputClass}
          />
        </div>
      </div>
    </section>
  );
}

export default DateRangeFilter;
