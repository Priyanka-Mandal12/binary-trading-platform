import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from '../../services/authService';

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

// Fetch the currently authenticated user
export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    if (!authService.hasSessionToken()) {
      return rejectWithValue({
        message: 'No active session.',
        unauthenticated: true,
      });
    }

    try {
      const response = await authService.getCurrentUser();
      return response.user ?? response;
    } catch (error) {
      if (error.response?.status === 401) {
        return rejectWithValue({
          message: 'No active session.',
          unauthenticated: true,
        });
      }

      return rejectWithValue({
        message: getErrorMessage(error, 'Unable to fetch user session.'),
        unauthenticated: false,
      });
    }
  }
);

// Login
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);

      let user = response.user;

      if (!user) {
        const currentUser = await authService.getCurrentUser();
        user = currentUser.user ?? currentUser;
      }

      if (!user) {
        return rejectWithValue('Unable to retrieve authenticated user.');
      }

      return { user };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Login failed. Please try again.'));
    }
  }
);

// Register
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      return await authService.register(userData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Registration failed. Please try again.'));
    }
  }
);

// Logout
export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    return await authService.logout();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Logout request failed.'));
  }
});

// Forgot password
export const requestPasswordReset = createAsyncThunk(
  'auth/requestPasswordReset',
  async (email, { rejectWithValue }) => {
    try {
      return await authService.forgotPassword(email);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Password recovery request failed.'));
    }
  }
);

// Reset password
export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async (resetData, { rejectWithValue }) => {
    try {
      return await authService.resetPassword(resetData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Password reset failed.'));
    }
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  initialized: false,

  loading: {
    session: false,
    login: false,
    register: false,
    logout: false,
    forgotPassword: false,
    resetPassword: false,
  },

  error: null,
  successMessage: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    clearAuthMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },

    clearAuthState: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      state.successMessage = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Current session
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading.session = true;
        state.error = null;
      })

      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading.session = false;
        state.initialized = true;
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
      })

      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading.session = false;
        state.initialized = true;

        state.user = null;
        state.isAuthenticated = false;

        if (!action.payload?.unauthenticated) {
          state.error = action.payload?.message || 'Unable to verify your session.';
        }
      })

      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading.login = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading.login = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.loading.login = false;
        state.error = action.payload || 'Login failed.';
      })

      // Registration
      .addCase(registerUser.pending, (state) => {
        state.loading.register = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(registerUser.fulfilled, (state) => {
        state.loading.register = false;
        state.successMessage = 'Registration successful.';
      })

      .addCase(registerUser.rejected, (state, action) => {
        state.loading.register = false;
        state.error = action.payload || 'Registration failed.';
      })

      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.loading.logout = true;
        state.error = null;
      })

      .addCase(logoutUser.fulfilled, (state) => {
        state.loading.logout = false;
        state.user = null;
        state.isAuthenticated = false;
        state.successMessage = null;
      })

      .addCase(logoutUser.rejected, (state, action) => {
        state.loading.logout = false;
        state.user = null;
        state.isAuthenticated = false;
        state.successMessage = null;
        state.error = action.payload || 'Logout request failed. Local session cleared.';
      })

      // Forgot password
      .addCase(requestPasswordReset.pending, (state) => {
        state.loading.forgotPassword = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(requestPasswordReset.fulfilled, (state) => {
        state.loading.forgotPassword = false;
        state.successMessage = 'Password recovery request submitted.';
      })

      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.loading.forgotPassword = false;
        state.error = action.payload || 'Password recovery failed.';
      })

      // Reset password
      .addCase(resetPassword.pending, (state) => {
        state.loading.resetPassword = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(resetPassword.fulfilled, (state) => {
        state.loading.resetPassword = false;
        state.successMessage = 'Password reset successful.';
      })

      .addCase(resetPassword.rejected, (state, action) => {
        state.loading.resetPassword = false;
        state.error = action.payload || 'Password reset failed.';
      });
  },
});

export const { clearAuthError, clearAuthMessages, clearAuthState } = authSlice.actions;

export default authSlice.reducer;
