import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle, ShieldCheck } from 'lucide-react';

import { setInvestmentAmount, setTradeDuration } from '../../store/slices/tradingSlice';

import AssetSelector from './AssetSelector';
import InvestmentInput from './InvestmentInput';
import TradeDuration from './TradeDuration';
import PayoutDisplay from './PayoutDisplay';
import BuySellButtons from './BuySellButtons';
import BalanceCard from './BalanceCard';

function TradeForm({
  balance,
  currency = 'USD',
  payoutPercentage,
  minAmount = 1,
  maxAmount,
  submitting = false,
  selectedAsset,
  onAssetChange,
  assets = [],
  onTradeIntent,
}) {
  const dispatch = useDispatch();

  const amount = useSelector((state) => state.trading.investmentAmount);
  const duration = useSelector((state) => state.trading.tradeDuration);

  const [error, setError] = useState('');

  const handleTrade = async (direction) => {
    setError('');

    const investment = Number(amount);

    if (!amount || !Number.isFinite(investment)) {
      setError('Please enter a valid investment amount.');
      return;
    }

    if (investment < minAmount) {
      setError(`Minimum investment is ${minAmount} ${currency}.`);
      return;
    }

    if (maxAmount !== undefined && investment > maxAmount) {
      setError(`Maximum investment is ${maxAmount} ${currency}.`);
      return;
    }

    if (!Number.isFinite(Number(duration)) || Number(duration) <= 0) {
      setError('Please select a valid trade duration.');
      return;
    }

    if (typeof onTradeIntent !== 'function') {
      setError('Trading service is not connected yet.');
      return;
    }

    try {
      await onTradeIntent({
        asset: selectedAsset,
        amount: investment,
        duration: Number(duration),
        direction,
        currency,
      });
    } catch (requestError) {
      setError(
        typeof requestError === 'string'
          ? requestError
          : requestError?.message || 'Unable to submit trade. Please try again.'
      );
    }
  };

  return (
    <div className="space-y-5">
      <BalanceCard balance={balance} currency={currency} />

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-200">Select Asset</h3>

        <AssetSelector
          selectedAsset={selectedAsset}
          assets={assets}
          onAssetChange={(value) => {
            onAssetChange(value);
            setError('');
          }}
        />
      </section>

      <InvestmentInput
        amount={amount}
        onAmountChange={(value) => {
          dispatch(setInvestmentAmount(value));
          setError('');
        }}
        minAmount={minAmount}
        maxAmount={maxAmount}
        currency={currency}
      />

      <TradeDuration
        duration={duration}
        onDurationChange={(value) => dispatch(setTradeDuration(value))}
      />

      <PayoutDisplay amount={amount} payoutPercentage={payoutPercentage} currency={currency} />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3">
        <BuySellButtons
          onBuy={() => handleTrade('BUY')}
          onSell={() => handleTrade('SELL')}
          disabled={submitting}
          loading={submitting}
        />

        <div className="flex items-start gap-2 rounded-lg bg-[#171f2a] p-3">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-gray-500" />

          <p className="text-[10px] leading-relaxed text-gray-500">
            Trade requests are subject to server validation, available balance, asset availability
            and platform trading rules. No trade is confirmed by this form.
          </p>
        </div>
      </div>
    </div>
  );
}

export default TradeForm;

