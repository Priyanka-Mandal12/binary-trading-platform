import { useState } from 'react';
import { ChevronDown, Search, TrendingUp } from 'lucide-react';
import { DEFAULT_ASSETS } from '../../constants/assets';

function AssetSelector({
  selectedAsset,
  onAssetChange,
  assets = DEFAULT_ASSETS,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const availableAssets =
    Array.isArray(assets) && assets.length > 0 ? assets : DEFAULT_ASSETS;

  const currentAsset =
    availableAssets.find((asset) => asset.symbol === selectedAsset) ||
    DEFAULT_ASSETS.find((asset) => asset.symbol === selectedAsset) ||
    availableAssets[0] ||
    DEFAULT_ASSETS[0];

  const filteredAssets = availableAssets.filter((asset) =>
    `${asset.symbol} ${asset.name}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (asset) => {
    onAssetChange?.(asset.symbol);
    setOpen(false);
    setSearch('');
  };

  return (
    <div className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((previous) => !previous)}
        className="flex w-full items-center justify-between rounded-xl border border-[#293442] bg-[#171f2a] p-3 text-left transition hover:border-blue-500/50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
            <TrendingUp size={19} className="text-blue-400" />
          </div>

          <div>
            <p className="text-sm font-semibold text-white">
              {currentAsset?.symbol || selectedAsset}
            </p>

            <p className="mt-1 text-xs text-gray-500">{currentAsset?.name || 'Selected market'}</p>
          </div>
        </div>

        <ChevronDown size={18} className={`text-gray-400 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[#293442] bg-[#151d28] shadow-2xl">
          <div className="border-b border-[#293442] p-3">
            <div className="flex items-center gap-2 rounded-lg border border-[#293442] bg-[#10151e] px-3">
              <Search size={15} className="text-gray-500" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search assets..."
                className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-2">
            {filteredAssets.length > 0 ? (
              filteredAssets.map((asset) => (
                <button
                  key={asset.symbol}
                  type="button"
                  onClick={() => handleSelect(asset)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left transition hover:bg-[#202a37] ${
                    currentAsset?.symbol === asset.symbol ? 'bg-blue-500/10' : ''
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium text-white">{asset.symbol}</p>

                    <p className="mt-1 text-xs text-gray-500">{asset.name}</p>
                  </div>

                  <span className="rounded-md bg-[#252e3a] px-2 py-1 text-[10px] text-gray-400">
                    {asset.category}
                  </span>
                </button>
              ))
            ) : (
              <p className="py-5 text-center text-xs text-gray-500">No matching assets found.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AssetSelector;
