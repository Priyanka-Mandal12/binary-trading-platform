import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const TradingContext = createContext(null);

const STORAGE_KEY = 'binary-trading-demo-state';

// Load previously saved demo data.
function loadTradingData() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) return null;

    const parsedData = JSON.parse(savedData);

    return {
      selectedAsset: parsedData.selectedAsset || 'EUR/USD',
      selectedTimeframe: parsedData.selectedTimeframe || '1m',
      investmentAmount: parsedData.investmentAmount ?? '',
      tradeDuration: parsedData.tradeDuration || 180,
      openTrades: Array.isArray(parsedData.openTrades) ? parsedData.openTrades : [],
      completedTrades: Array.isArray(parsedData.completedTrades) ? parsedData.completedTrades : [],
    };
  } catch (error) {
    console.error('Could not load saved trading data:', error);
    return null;
  }
}

export function TradingProvider({ children }) {
  const [initialData] = useState(loadTradingData);

  const [selectedAsset, setSelectedAsset] = useState(() => initialData?.selectedAsset || 'EUR/USD');

  const [selectedTimeframe, setSelectedTimeframe] = useState(
    () => initialData?.selectedTimeframe || '1m'
  );

  const [investmentAmount, setInvestmentAmount] = useState(
    () => initialData?.investmentAmount ?? ''
  );

  const [tradeDuration, setTradeDuration] = useState(() => initialData?.tradeDuration || 180);

  const [openTrades, setOpenTrades] = useState(() => initialData?.openTrades || []);

  const [completedTrades, setCompletedTrades] = useState(() => initialData?.completedTrades || []);

  // Automatically save trading data whenever it changes.
  useEffect(() => {
    try {
      const dataToSave = {
        selectedAsset,
        selectedTimeframe,
        investmentAmount,
        tradeDuration,
        openTrades,
        completedTrades,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Could not save trading data:', error);
    }
  }, [
    selectedAsset,
    selectedTimeframe,
    investmentAmount,
    tradeDuration,
    openTrades,
    completedTrades,
  ]);

  // Add a new demo trade.
  const addDemoTrade = (tradeDetails) => {
    const trade = {
      ...tradeDetails,
      id: `DEMO-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      status: 'OPEN',
      demo: true,
      openedAt: new Date().toISOString(),
    };

    setOpenTrades((previous) => [...previous, trade]);

    return trade;
  };

  // Settle a demo trade.
  const settleDemoTrade = (tradeId, settlement = {}) => {
    const trade = openTrades.find((item) => item.id === tradeId);

    // Prevent a trade from being settled more than once.
    if (!trade) return null;

    const completedTrade = {
      ...trade,
      ...settlement,
      status: 'COMPLETED',
      closedAt: settlement.closedAt || new Date().toISOString(),
    };

    setOpenTrades((previous) => previous.filter((item) => item.id !== tradeId));

    setCompletedTrades((previous) => [completedTrade, ...previous]);

    return completedTrade;
  };

  // Keep chart entry markers available after trades are completed.
  const tradeMarkers = useMemo(
    () =>
      [...completedTrades, ...openTrades]
        .filter((trade) => trade.markerTime !== undefined && trade.markerTime !== null)
        .map((trade) => ({
          id: trade.id,
          time: trade.markerTime,
          direction: trade.direction,
          label: 'DEMO',
        })),
    [openTrades, completedTrades]
  );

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

      openTrades,
      completedTrades,
      tradeMarkers,

      addDemoTrade,
      settleDemoTrade,
    }),
    [
      selectedAsset,
      selectedTimeframe,
      investmentAmount,
      tradeDuration,
      openTrades,
      completedTrades,
      tradeMarkers,
    ]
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
