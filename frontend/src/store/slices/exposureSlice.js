import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import exposureService from '../../services/exposureService';

export const fetchExposureSnapshot = createAsyncThunk(
  'exposure/fetchSnapshot',
  async (_, { rejectWithValue }) => {
    try {
      const response = await exposureService.getSnapshot();
      const exposure = response?.exposure ?? response;

      if (!exposure || typeof exposure !== 'object' || Array.isArray(exposure)) {
        throw new Error('Invalid exposure response received.');
      }

      return {
        exposure,
        timestamp: response?.timestamp ?? Date.now(),
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        'Unable to load exposure data.'
      );
    }
  }
);

const exposureSlice = createSlice({
  name: 'exposure',
  initialState: {
    snapshot: null,
    updatedAt: null,
    loading: false,
    error: null,
  },
  reducers: {
    updateExposureSnapshot: (state, action) => {
      const payload = action.payload;
      if (!payload || typeof payload !== 'object') return;

      const exposure = payload.exposure ?? payload;
      if (!exposure || typeof exposure !== 'object' || Array.isArray(exposure)) return;

      state.snapshot = exposure;
      state.updatedAt = payload.timestamp ?? Date.now();
      state.error = null;
    },
    clearExposure: (state) => {
      state.snapshot = null;
      state.updatedAt = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExposureSnapshot.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExposureSnapshot.fulfilled, (state, action) => {
        state.loading = false;
        state.snapshot = action.payload.exposure;
        state.updatedAt = action.payload.timestamp;
      })
      .addCase(fetchExposureSnapshot.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unable to load exposure data.';
      });
  },
});

export const { updateExposureSnapshot, clearExposure } = exposureSlice.actions;
export const selectExposureSnapshot = (state) => state.exposure.snapshot;

export default exposureSlice.reducer;
