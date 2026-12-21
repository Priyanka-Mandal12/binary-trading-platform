import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTradeHistory,
  setHistoryFilters,
} from '../store/slices/historySlice';

function useTradeHistory(initialFilters = {}) {
  const dispatch = useDispatch();
  const {
    trades,
    statistics,
    pagination,
    filters,
    loading,
    error,
  } = useSelector((state) => state.history);

  useEffect(() => {
    if (Object.keys(filters).length === 0 && Object.keys(initialFilters).length > 0) {
      dispatch(setHistoryFilters(initialFilters));
    }
  }, [dispatch, filters, initialFilters]);

  const fetchHistory = useCallback(() => {
    return dispatch(fetchTradeHistory(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const updateFilters = useCallback((newFilters) => {
    dispatch(setHistoryFilters(newFilters));
  }, [dispatch]);

  return {
    trades,
    statistics,
    pagination,
    filters,
    loading,
    error,
    updateFilters,
    refreshHistory: fetchHistory,
  };
}

export default useTradeHistory;
