import { createContext, useContext, useMemo, useState } from 'react';

const TradingContext = createContext(null);

export function TradingProvider({ children }) {
  const [selectedAsset, setSelectedAsset] = useState('EUR/USD');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1m');
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [tradeDuration, setTradeDuration] = useState(180);

  const value = useMemo(
    () => ({
      selectedAsset,
      setSelectedAsset,

      selectedTimeframe,
      setSelectedTimeframe,

      investmentAmount,
      setInvestmentAmount,

      tradeDuration,
      setTradeDuration,
    }),
    [selectedAsset, selectedTimeframe, investmentAmount, tradeDuration]
  );

  return <TradingContext.Provider value={value}>{children}</TradingContext.Provider>;
}

export function useTrading() {
  const context = useContext(TradingContext);

  if (!context) {
    throw new Error('useTrading must be used inside a TradingProvider.');
  }

  return context;
}

export default TradingContext;
