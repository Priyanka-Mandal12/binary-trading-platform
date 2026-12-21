import { Minus, Plus, Wallet } from 'lucide-react';

function InvestmentInput({ amount, onAmountChange, minAmount = 1, maxAmount, currency = 'USD' }) {
  const numericAmount = Number(amount) || 0;

  const updateAmount = (value) => {
    const inputValue = String(value);

    // Allow empty input and up to two decimal places.
    if (!/^\d*\.?\d{0,2}$/.test(inputValue)) {
      return;
    }

    onAmountChange?.(inputValue);
  };

  const adjustAmount = (difference) => {
    const currentAmount = numericAmount || minAmount;

    let nextAmount = Math.max(minAmount, Number((currentAmount + difference).toFixed(2)));

    if (maxAmount !== undefined) {
      nextAmount = Math.min(nextAmount, maxAmount);
    }

    updateAmount(String(nextAmount));
  };

  const quickAmounts = [10, 25, 50, 100].filter(
    (value) => value >= minAmount && (maxAmount === undefined || value <= maxAmount)
  );

  return (
    <div className="space-y-3">
      {/* LABEL */}
      <div className="flex items-center justify-between">
        <label htmlFor="investment-amount" className="text-sm font-medium text-gray-300">
          Investment Amount
        </label>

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
          disabled={!amount || numericAmount <= minAmount}
          aria-label="Decrease investment"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#252e3a] text-gray-400 transition hover:bg-[#303b49] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Minus size={16} />
        </button>

        <input
          id="investment-amount"
          type="text"
          inputMode="decimal"
          value={amount}
          onChange={(event) => updateAmount(event.target.value)}
          placeholder="Enter amount"
          aria-label="Investment amount"
          autoComplete="off"
          className="w-full min-w-0 bg-transparent text-center text-lg font-semibold text-white outline-none placeholder:text-gray-600"
        />

        <button
          type="button"
          onClick={() => adjustAmount(1)}
          disabled={maxAmount !== undefined && numericAmount >= maxAmount}
          aria-label="Increase investment"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#252e3a] text-gray-400 transition hover:bg-[#303b49] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* QUICK AMOUNTS */}
      {quickAmounts.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {quickAmounts.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => updateAmount(String(value))}
              className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                numericAmount === value
                  ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                  : 'border-[#293442] bg-[#171f2a] text-gray-400 hover:border-gray-500 hover:text-white'
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      )}

      {/* LIMIT INFORMATION */}
      <div className="flex flex-wrap justify-between gap-2 text-xs text-gray-500">
        <span>
          Minimum: {minAmount} {currency}
        </span>

        {maxAmount !== undefined && (
          <span>
            Maximum: {maxAmount} {currency}
          </span>
        )}
      </div>
    </div>
  );
}

export default InvestmentInput;
