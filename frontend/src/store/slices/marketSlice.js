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
  async ({ asset, timeframe }, { rejectWithValue }) => {
    try {
      const response = await demoMarketService.getCandles({
        asset,
        timeframe,
      });

      if (!Array.isArray(response?.candles)) {
        throw new Error('Invalid demo candle data.');
      }

      return { asset, timeframe, candles: response.candles };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to load market candles.'));
    }
  }
);

const initialState = {
  assets: [],
  candles: [],
  selectedMarket: null,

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

    clearMarketData: (state) => {
      state.candles = [];
      state.prices = {};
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

      .addCase(fetchMarketCandles.pending, (state) => {
        state.candlesLoading = true;
        state.candlesError = null;
      })
      .addCase(fetchMarketCandles.fulfilled, (state, action) => {
        state.candlesLoading = false;
        state.selectedMarket = {
          asset: action.payload.asset,
          timeframe: action.payload.timeframe,
        };
        state.candles = action.payload.candles;
      })
      .addCase(fetchMarketCandles.rejected, (state, action) => {
        state.candlesLoading = false;
        state.candles = [];
        state.candlesError = action.payload;
      });
  },
});

export const { setMarketSocketStatus, setMarketSocketError, updateMarketPrice, clearMarketData } =
  marketSlice.actions;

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
