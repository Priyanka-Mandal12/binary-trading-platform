import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import marketService from '../../services/marketService';
import demoMarketService from '../../services/demoMarketService';

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

export const fetchMarketAssets = createAsyncThunk(
  'market/fetchAssets',
  async (_, { rejectWithValue }) => {
    try {
      const response = await marketService.getAssets();

      if (!Array.isArray(response?.assets)) {
        throw new Error('Invalid market assets data received.');
      }

      return response.assets;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to load market assets.'));
    }
  }
);

export const fetchMarketCandles = createAsyncThunk(
  'market/fetchCandles',
  async ({ asset, timeframe, from, to }, { rejectWithValue }) => {
    try {
      const response = await marketService.getCandles({
        asset,
        timeframe,
        from,
        to,
      });

      if (!Array.isArray(response?.candles) || response.candles.length === 0) {
        throw new Error('Invalid or empty backend candle data received.');
      }

      return {
        asset,
        timeframe,
        candles: response.candles,
        dataSource: 'backend',
        warning: null,
      };
    } catch (error) {
      try {
        const demoResponse = await demoMarketService.getCandles({
          asset,
          timeframe,
          from,
          to,
        });

        if (!Array.isArray(demoResponse?.candles) || demoResponse.candles.length === 0) {
          throw new Error('Demo market data is unavailable.');
        }

        return {
          asset,
          timeframe,
          candles: demoResponse.candles,
          dataSource: 'demo',
          warning: getErrorMessage(error, 'Backend market data is unavailable.'),
        };
      } catch (demoError) {
        return rejectWithValue(
          getErrorMessage(demoError, 'Unable to load market candles.')
        );
      }
    }
  }
);

const initialState = {
  assets: [],
  candles: [],
  candlesSource: null,
  candlesWarning: null,
  selectedMarket: null,
  requestedMarket: null,
  currentCandlesRequestId: null,

  prices: {},

  socket: {
    status: 'disconnected',
    error: null,
  },

  assetsLoading: false,
  candlesLoading: false,
  assetsError: null,
  candlesError: null,
};

const marketSlice = createSlice({
  name: 'market',
  initialState,

  reducers: {
    setMarketSocketStatus: (state, action) => {
      state.socket.status = action.payload;
      if (action.payload === 'connected') {
        state.socket.error = null;
      }
    },

    setMarketSocketError: (state, action) => {
      state.socket.status = 'error';
      state.socket.error = action.payload;
    },

    updateMarketPrice: (state, action) => {
      const { asset, price, timestamp } = action.payload;

      if (!asset || !Number.isFinite(Number(price))) return;

      const previous = state.prices[asset];

      state.prices[asset] = {
        price: Number(price),
        previousPrice: previous?.price ?? null,
        lastUpdated: timestamp ?? Date.now(),
      };
    },

    updateMarketCandle: (state, action) => {
      const { asset, timeframe, candle } = action.payload || {};
      const normalize = (value) =>
        String(value || '').replace(/[\/\s_-]/g, '').toUpperCase();

      if (
        !state.selectedMarket ||
        normalize(state.selectedMarket.asset) !== normalize(asset) ||
        state.selectedMarket.timeframe !== timeframe ||
        !candle ||
        candle.time === undefined
      ) return;

      const valid = ['open', 'high', 'low', 'close'].every(
        (field) => Number.isFinite(Number(candle[field]))
      );

      if (!valid) return;

      const normalizedCandle = {
        time: candle.time,
        open: Number(candle.open),
        high: Number(candle.high),
        low: Number(candle.low),
        close: Number(candle.close),
      };

      const index = state.candles.findIndex(
        (item) => item.time === normalizedCandle.time
      );

      if (index >= 0) {
        state.candles[index] = normalizedCandle;
      } else {
        state.candles.push(normalizedCandle);
        state.candles.sort((a, b) => Number(a.time) - Number(b.time));
      }
    },

    clearMarketData: (state) => {
      state.candles = [];
      state.prices = {};
      state.selectedMarket = null;
      state.requestedMarket = null;
      state.currentCandlesRequestId = null;
      state.candlesLoading = false;
      state.candlesError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchMarketAssets.pending, (state) => {
        state.assetsLoading = true;
        state.assetsError = null;
      })
      .addCase(fetchMarketAssets.fulfilled, (state, action) => {
        state.assetsLoading = false;
        state.assets = action.payload;
      })
      .addCase(fetchMarketAssets.rejected, (state, action) => {
        state.assetsLoading = false;
        state.assetsError = action.payload;
      })

      .addCase(fetchMarketCandles.pending, (state, action) => {
        state.currentCandlesRequestId = action.meta.requestId;
        state.requestedMarket = {
          asset: action.meta.arg.asset,
          timeframe: action.meta.arg.timeframe,
        };
        state.candlesLoading = true;
        state.candlesError = null;
      })
      .addCase(fetchMarketCandles.fulfilled, (state, action) => {
        if (state.currentCandlesRequestId !== action.meta.requestId) return;

        state.candlesLoading = false;
        state.currentCandlesRequestId = null;
        state.requestedMarket = null;
        state.selectedMarket = {
          asset: action.payload.asset,
          timeframe: action.payload.timeframe,
        };
        state.candles = action.payload.candles;
        state.candlesSource = action.payload.dataSource;
        state.candlesWarning = action.payload.warning;
      })
      .addCase(fetchMarketCandles.rejected, (state, action) => {
        if (state.currentCandlesRequestId !== action.meta.requestId) return;

        state.candlesLoading = false;
        state.currentCandlesRequestId = null;
        state.requestedMarket = null;
        state.candles = [];
        state.candlesSource = null;
        state.candlesWarning = null;
        state.candlesError =
          action.payload || action.error?.message || 'Unable to load backend market candles.';
      });
  },
});

export const {
  setMarketSocketStatus,
  setMarketSocketError,
  updateMarketPrice,
  updateMarketCandle,
  clearMarketData,
} = marketSlice.actions;

export const selectMarketAssets = (state) => state.market.assets;
export const selectMarketCandles = (state) => state.market.candles;
export const selectMarketSocket = (state) => state.market.socket;

export const selectLivePrice = (asset) => (state) =>
  state.market.prices[asset] || {
    price: null,
    previousPrice: null,
    lastUpdated: null,
  };

export default marketSlice.reducer;

