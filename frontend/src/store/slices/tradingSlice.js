import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'binary-trading-demo-state';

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

const initialData = loadTradingData();

const initialState = {
  selectedAsset: initialData?.selectedAsset || 'EUR/USD',
  selectedTimeframe: initialData?.selectedTimeframe || '1m',
  investmentAmount: initialData?.investmentAmount ?? '',
  tradeDuration: initialData?.tradeDuration || 180,
  openTrades: initialData?.openTrades || [],
  completedTrades: initialData?.completedTrades || [],
};

const tradingSlice = createSlice({
  name: 'trading',
  initialState,

  reducers: {
    setSelectedAsset: (state, action) => {
      state.selectedAsset = action.payload;
    },

    setSelectedTimeframe: (state, action) => {
      state.selectedTimeframe = action.payload;
    },

    setInvestmentAmount: (state, action) => {
      state.investmentAmount = action.payload;
    },

    setTradeDuration: (state, action) => {
      state.tradeDuration = action.payload;
    },

    addDemoTrade: {
      reducer: (state, action) => {
        state.openTrades.push(action.payload);
      },

      prepare: (tradeDetails) => ({
        payload: {
          ...tradeDetails,
          id: `DEMO-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          status: 'OPEN',
          demo: true,
          openedAt: new Date().toISOString(),
        },
      }),
    },

    settleDemoTrade: {
      reducer: (state, action) => {
        const { tradeId, settlement } = action.payload;

        const trade = state.openTrades.find((item) => item.id === tradeId);

        if (!trade) return;

        const completedTrade = {
          ...trade,
          ...settlement,
          status: 'COMPLETED',
          closedAt: settlement.closedAt || new Date().toISOString(),
        };

        state.openTrades = state.openTrades.filter((item) => item.id !== tradeId);

        state.completedTrades.unshift(completedTrade);
      },

      prepare: (tradeId, settlement = {}) => ({
        payload: { tradeId, settlement },
      }),
    },
  },
});

export const {
  setSelectedAsset,
  setSelectedTimeframe,
  setInvestmentAmount,
  setTradeDuration,
  addDemoTrade,
  settleDemoTrade,
} = tradingSlice.actions;

export const selectTradeMarkers = (state) =>
  [...state.trading.openTrades, ...state.trading.completedTrades]
    .filter((trade) => trade.markerTime !== undefined && trade.markerTime !== null)
    .map((trade) => ({
      id: trade.id,
      time: trade.markerTime,
      direction: trade.direction,
      label: 'DEMO',
    }));

export default tradingSlice.reducer;
