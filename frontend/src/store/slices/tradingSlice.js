import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import tradeService from '../../services/tradeService';

const STORAGE_KEY = 'binary-trading-demo-state';

function loadTradingData() {
  try {
    if (typeof window === 'undefined') return null;

    const savedData = window.localStorage.getItem(STORAGE_KEY);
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

export const fetchOpenTrades = createAsyncThunk(
  'trading/fetchOpenTrades',
  async (_, { rejectWithValue }) => {
    try {
      const response = await tradeService.getOpenTrades();

      if (!Array.isArray(response?.trades)) {
        throw new Error('Invalid open trades data received.');
      }

      return response.trades;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to load open trades.'
      );
    }
  }
);

export const executeTradeRequest = createAsyncThunk(
  'trading/executeTrade',
  async (tradeDetails, { rejectWithValue }) => {
    try {
      return await tradeService.createTrade(tradeDetails);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to submit trade request.'
      );
    }
  }
);

const initialState = {
  selectedAsset: initialData?.selectedAsset || 'EUR/USD',
  selectedTimeframe: initialData?.selectedTimeframe || '1m',
  investmentAmount: initialData?.investmentAmount ?? '',
  tradeDuration: initialData?.tradeDuration || 180,
  openTrades: initialData?.openTrades || [],
  completedTrades: initialData?.completedTrades || [],

  remoteOpenTrades: [],
  openTradesLoading: false,
  openTradesError: null,

  executionLoading: false,
  tradeResult: null,
  latestSettledTrade: null,
  executionError: null,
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
          closedAt: settlement.closedAt,
        };

        state.openTrades = state.openTrades.filter((item) => item.id !== tradeId);
        state.completedTrades.unshift(completedTrade);
      },
      prepare: (tradeId, settlement = {}) => ({
        payload: {
          tradeId,
          settlement: {
            ...settlement,
            closedAt: settlement.closedAt || new Date().toISOString(),
          },
        },
      }),
    },

    receiveTradeUpdate: (state, action) => {
      const trade = action.payload?.trade ?? action.payload;
      if (!trade?.id || trade.status !== 'OPEN') return;

      const existingIndex = state.remoteOpenTrades.findIndex((item) => item.id === trade.id);

      if (existingIndex >= 0) {
        state.remoteOpenTrades[existingIndex] = trade;
      } else {
        state.remoteOpenTrades.unshift(trade);
      }
    },

    receiveTradeSettled: (state, action) => {
      const trade = action.payload?.trade ?? action.payload;
      if (!trade?.id) return;

      state.remoteOpenTrades = state.remoteOpenTrades.filter((item) => item.id !== trade.id);
      state.latestSettledTrade = trade;
      state.tradeResult = trade;
    },

    clearTradeResult: (state) => {
      state.tradeResult = null;
      state.latestSettledTrade = null;
      state.executionError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchOpenTrades.pending, (state) => {
        state.openTradesLoading = true;
        state.openTradesError = null;
      })
      .addCase(fetchOpenTrades.fulfilled, (state, action) => {
        state.openTradesLoading = false;
        state.remoteOpenTrades = action.payload;
      })
      .addCase(fetchOpenTrades.rejected, (state, action) => {
        state.openTradesLoading = false;
        state.openTradesError = action.payload || 'Unable to load open trades.';
      })
      .addCase(executeTradeRequest.pending, (state) => {
        state.executionLoading = true;
        state.executionError = null;
        state.tradeResult = null;
      })
      .addCase(executeTradeRequest.fulfilled, (state, action) => {
        state.executionLoading = false;
        state.tradeResult = action.payload?.trade ?? action.payload;
      })
      .addCase(executeTradeRequest.rejected, (state, action) => {
        state.executionLoading = false;
        state.executionError = action.payload || 'Unable to submit trade request.';
      });
  },
});

export const {
  setSelectedAsset,
  setSelectedTimeframe,
  setInvestmentAmount,
  setTradeDuration,
  addDemoTrade,
  settleDemoTrade,
  receiveTradeUpdate,
  receiveTradeSettled,
  clearTradeResult,
} = tradingSlice.actions;

export const selectTradeMarkers = (state) =>
  [...state.trading.remoteOpenTrades, ...state.trading.openTrades, ...state.trading.completedTrades]
    .filter((trade) => trade.markerTime !== undefined && trade.markerTime !== null)
    .map((trade) => ({
      id: trade.id,
      time: trade.markerTime,
      direction: trade.direction,
      label: 'DEMO',
    }));

export default tradingSlice.reducer;

