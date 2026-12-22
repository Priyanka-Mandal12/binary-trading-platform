import { configureStore } from '@reduxjs/toolkit';

import tradingReducer from './slices/tradingSlice';
import authReducer from './slices/authSlice';
import accountReducer from './slices/accountSlice';
import marketReducer from './slices/marketSlice';
import historyReducer from './slices/historySlice';
import exposureReducer from './slices/exposureSlice';

const store = configureStore({
  reducer: {
    trading: tradingReducer,
    auth: authReducer,
    account: accountReducer,
    market: marketReducer,
    history: historyReducer,
    exposure: exposureReducer,
  },
});

store.subscribe(() => {
  try {
    if (typeof window === 'undefined') return;

    const { trading } = store.getState();

    const demoTradingData = {
      selectedAsset: trading.selectedAsset,
      selectedTimeframe: trading.selectedTimeframe,
      investmentAmount: trading.investmentAmount,
      tradeDuration: trading.tradeDuration,
      openTrades: trading.openTrades,
      completedTrades: trading.completedTrades,
    };

    window.localStorage.setItem(
      'binary-trading-demo-state',
      JSON.stringify(demoTradingData)
    );
  } catch (error) {
    console.error('Could not save trading data:', error);
  }
});

export default store;
