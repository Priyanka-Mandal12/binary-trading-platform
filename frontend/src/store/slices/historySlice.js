import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import tradeService from '../../services/tradeService';

export const fetchTradeHistory = createAsyncThunk(
  'history/fetchTradeHistory',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await tradeService.getTradeHistory(filters);

      if (!Array.isArray(response?.trades)) {
        throw new Error('Invalid trade history data received.');
      }

      return {
        trades: response.trades,
        statistics: response.statistics || {},
        pagination: {
          currentPage: response.pagination?.currentPage || 1,
          totalPages: response.pagination?.totalPages || 1,
          totalTrades: response.pagination?.totalTrades || 0,
        },
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to load trade history.'
      );
    }
  }
);

const historySlice = createSlice({
  name: 'history',

  initialState: {
    trades: [],
    statistics: {},
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalTrades: 0,
    },
    filters: {},
    loading: false,
    error: null,
  },

  reducers: {
    setHistoryFilters: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
    },

    clearHistoryFilters: (state) => {
      state.filters = {};
    },

    clearHistoryError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchTradeHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTradeHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.trades = action.payload.trades;
        state.statistics = action.payload.statistics;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTradeHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unable to load trade history.';
      });
  },
});

export const { setHistoryFilters, clearHistoryFilters, clearHistoryError } = historySlice.actions;

export const selectTradeHistory = (state) => state.history.trades;
export const selectTradeStatistics = (state) => state.history.statistics;
export const selectTradePagination = (state) => state.history.pagination;
export const selectHistoryFilters = (state) => state.history.filters;

export default historySlice.reducer;
