import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  executeTradeRequest,
  clearTradeResult as clearTradeResultAction,
} from '../store/slices/tradingSlice';

function useTradeExecution() {
  const dispatch = useDispatch();

  const {
    executionLoading,
    tradeResult,
    executionError,
  } = useSelector((state) => state.trading);

  const executeTrade = useCallback(async (tradeDetails) => {
    try {
      return await dispatch(executeTradeRequest(tradeDetails)).unwrap();
    } catch {
      return null;
    }
  }, [dispatch]);

  const clearTradeResult = useCallback(() => {
    dispatch(clearTradeResultAction());
  }, [dispatch]);

  return {
    submitting: executionLoading,
    tradeResult,
    error: executionError,
    executeTrade,
    clearTradeResult,
  };
}

export default useTradeExecution;
