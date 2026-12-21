import { useCallback, useEffect, useState } from 'react';
import tradeService from '../services/tradeService';

function useTradeHistory(initialFilters = {}) {
  const [trades, setTrades] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTrades: 0,
  });

  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTradeHistory = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await tradeService.getTradeHistory(filters);

      if (!Array.isArray(response?.trades)) {
        throw new Error('Invalid trade history data received from the API.');
      }

      setTrades(response.trades);
      setStatistics(response.statistics || {});

      setPagination({
        currentPage: response.pagination?.currentPage || 1,
        totalPages: response.pagination?.totalPages || 1,
        totalTrades: response.pagination?.totalTrades || 0,
      });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load trade history.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTradeHistory();
  }, [fetchTradeHistory]);

  const updateFilters = (newFilters) => {
    setFilters((previousFilters) => ({
      ...previousFilters,
      ...newFilters,
    }));
  };

  return {
    trades,
    statistics,
    pagination,
    filters,
    loading,
    error,
    updateFilters,
    refreshHistory: fetchTradeHistory,
  };
}

export default useTradeHistory;
