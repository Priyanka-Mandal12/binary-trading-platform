import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import accountService from '../../services/accountService';

export const fetchAccountBalance = createAsyncThunk(
  'account/fetchBalance',
  async (_, { rejectWithValue }) => {
    try {
      return await accountService.getBalance();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Unable to load account balance.'
      );
    }
  }
);

const accountSlice = createSlice({
  name: 'account',
  initialState: {
    balance: null,
    currency: 'USD',
    loading: false,
    error: null,
  },
  reducers: {
    setAccountBalance: (state, action) => {
      state.balance = action.payload;
    },
    setAccountCurrency: (state, action) => {
      state.currency = action.payload;
    },
    clearAccountError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccountBalance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccountBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.balance = action.payload.balance ?? null;
        state.currency = action.payload.currency || 'USD';
      })
      .addCase(fetchAccountBalance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unable to load account balance.';
      });
  },
});

export const { setAccountBalance, setAccountCurrency, clearAccountError } = accountSlice.actions;

export const selectAccountBalance = (state) => state.account.balance;
export const selectAccountCurrency = (state) => state.account.currency;

export default accountSlice.reducer;
