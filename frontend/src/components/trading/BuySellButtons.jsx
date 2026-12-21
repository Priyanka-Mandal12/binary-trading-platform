import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

function BuySellButtons({ onBuy, onSell, disabled = false, loading = false }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {/* BUY BUTTON */}
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => onBuy?.()}
        className="group flex min-h-[62px] items-center justify-center gap-2 rounded-xl bg-[#16c784] px-3 py-3 text-white shadow-lg shadow-emerald-500/10 transition-all duration-200 hover:bg-[#10a873] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowUpRight
          size={22}
          strokeWidth={2.5}
          className="transition-transform group-hover:-translate-y-0.5"
        />

        <div className="text-left">
          <span className="block text-sm font-bold tracking-wide">BUY</span>

          <span className="block text-[10px] text-white/80">Higher</span>
        </div>
      </button>

      {/* SELL BUTTON */}
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => onSell?.()}
        className="group flex min-h-[62px] items-center justify-center gap-2 rounded-xl bg-[#ea3943] px-3 py-3 text-white shadow-lg shadow-red-500/10 transition-all duration-200 hover:bg-[#d52d38] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowDownRight
          size={22}
          strokeWidth={2.5}
          className="transition-transform group-hover:translate-y-0.5"
        />

        <div className="text-left">
          <span className="block text-sm font-bold tracking-wide">SELL</span>

          <span className="block text-[10px] text-white/80">Lower</span>
        </div>
      </button>
    </div>
  );
}

export default BuySellButtons;
