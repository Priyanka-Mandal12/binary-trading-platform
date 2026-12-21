import { Search, Filter, RotateCcw } from 'lucide-react';

function TradeHistoryFilters({ filters = {}, onFilterChange, assets = [], onReset }) {
  const updateFilter = (name, value) => {
    onFilterChange?.({
      ...filters,
      [name]: value,
    });
  };

  const inputClass =
    'w-full rounded-lg border border-[#303b49] bg-[#19212c] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#3b82f6]';

  return (
    <section className="rounded-xl border border-[#252e3a] bg-[#121821] p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter size={17} className="text-[#60a5fa]" />
          <h3 className="text-sm font-semibold text-white">Filter Trades</h3>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-medium text-[#8994a5] transition hover:text-white"
        >
          <RotateCcw size={13} />
          Reset filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <label htmlFor="trade-search" className="mb-1.5 block text-xs text-[#8994a5]">
            Search
          </label>

          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#778395]" />

            <input
              id="trade-search"
              type="text"
              value={filters.search || ''}
              onChange={(event) => updateFilter('search', event.target.value)}
              placeholder="Search trade ID..."
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="trade-asset" className="mb-1.5 block text-xs text-[#8994a5]">
            Asset
          </label>

          <select
            id="trade-asset"
            value={filters.asset || ''}
            onChange={(event) => updateFilter('asset', event.target.value)}
            className={inputClass}
          >
            <option value="">All assets</option>

            {assets.map((asset) => {
              const value = typeof asset === 'string' ? asset : asset.value;

              const label = typeof asset === 'string' ? asset : asset.label;

              return (
                <option key={value} value={value}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label htmlFor="trade-direction" className="mb-1.5 block text-xs text-[#8994a5]">
            Direction
          </label>

          <select
            id="trade-direction"
            value={filters.direction || ''}
            onChange={(event) => updateFilter('direction', event.target.value)}
            className={inputClass}
          >
            <option value="">All directions</option>
            <option value="BUY">Buy</option>
            <option value="SELL">Sell</option>
          </select>
        </div>

        <div>
          <label htmlFor="trade-result" className="mb-1.5 block text-xs text-[#8994a5]">
            Result
          </label>

          <select
            id="trade-result"
            value={filters.result || ''}
            onChange={(event) => updateFilter('result', event.target.value)}
            className={inputClass}
          >
            <option value="">All results</option>
            <option value="WIN">Win</option>
            <option value="LOSS">Loss</option>
            <option value="PENDING">Pending</option>
          </select>
        </div>
      </div>
    </section>
  );
}

export default TradeHistoryFilters;
