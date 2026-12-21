import { Minus, Plus, Wallet } from 'lucide-react';

function InvestmentInput({ amount, onAmountChange, minAmount = 1, maxAmount, currency = 'USD' }) {
  const numericAmount = Number(amount) || 0;

  const updateAmount = (value) => {
    if (value === '' || value === null) {
      onAmountChange?.('');
      return;
    }

    const nextAmount = Number(value);

    if (!Number.isFinite(nextAmount) || nextAmount < 0) {
      return;
    }

    if (maxAmount !== undefined && nextAmount > maxAmount) {
      onAmountChange?.(String(maxAmount));
      return;
    }

    onAmountChange?.(String(nextAmount));
  };

  const adjustAmount = (difference) => {
    const nextAmount = Math.max(minAmount, numericAmount + difference);

    updateAmount(maxAmount !== undefined ? Math.min(nextAmount, maxAmount) : nextAmount);
  };

  return (
    <div className="space-y-3">
      {/* LABEL */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">Investment Amount</label>

        <span className="flex items-center gap-1 text-xs text-gray-500">
          <Wallet size={13} />
          {currency}
        </span>
      </div>

      {/* AMOUNT INPUT */}
      <div className="flex items-center gap-2 rounded-xl border border-[#293442] bg-[#171f2a] p-2 transition focus-within:border-blue-500">
        <button
          type="button"
          onClick={() => adjustAmount(-1)}
          disabled={numericAmount <= minAmount}
          aria-label="Decrease investment"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#252e3a] text-gray-400 transition hover:text-white disabled:opacity-30"
        >
          <Minus size={16} />
        </button>

        <input
          type="number"
          min={minAmount}
          max={maxAmount}
          step="0.01"
          value={amount}
          onChange={(event) => updateAmount(event.target.value)}
          placeholder="Enter amount"
          aria-label="Investment amount"
          className="w-full min-w-0 bg-transparent text-center text-lg font-semibold text-white outline-none placeholder:text-gray-600"
        />

        <button
          type="button"
          onClick={() => adjustAmount(1)}
          disabled={maxAmount !== undefined && numericAmount >= maxAmount}
          aria-label="Increase investment"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#252e3a] text-gray-400 transition hover:text-white disabled:opacity-30"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* QUICK AMOUNTS */}
      <div className="grid grid-cols-4 gap-2">
        {[10, 25, 50, 100].map((value) => (
          <button
            key={value}
            type="button"
            disabled={maxAmount !== undefined && value > maxAmount}
            onClick={() => updateAmount(value)}
            className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
              numericAmount === value
                ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                : 'border-[#293442] bg-[#171f2a] text-gray-400 hover:border-gray-500 hover:text-white'
            } disabled:cursor-not-allowed disabled:opacity-30`}
          >
            {value}
          </button>
        ))}
      </div>

      {maxAmount !== undefined && (
        <p className="text-xs text-gray-500">
          Maximum available: {maxAmount} {currency}
        </p>
      )}
    </div>
  );
}

export default InvestmentInput;
