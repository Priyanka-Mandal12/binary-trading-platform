import { configureStore } from '@reduxjs/toolkit';
import tradingReducer from './slices/tradingSlice';

const store = configureStore({
  reducer: {
    trading: tradingReducer,
  },
});

// Persist trading data using the existing Local Storage key.
store.subscribe(() => {
  try {
    const { trading } = store.getState();

    localStorage.setItem('binary-trading-demo-state', JSON.stringify(trading));
  } catch (error) {
    console.error('Could not save trading data:', error);
  }
});

export default store;
