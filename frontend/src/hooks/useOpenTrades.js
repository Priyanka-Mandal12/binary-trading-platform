import { useCallback, useEffect, useState } from 'react';
import tradeService from '../services/tradeService';

function useOpenTrades() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOpenTrades = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await tradeService.getOpenTrades();

      if (!Array.isArray(response?.trades)) {
        throw new Error('Invalid open trades data received from the API.');
      }

      setTrades(response.trades);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load open trades.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOpenTrades();
  }, [fetchOpenTrades]);

  return {
    trades,
    loading,
    error,
    refreshTrades: fetchOpenTrades,
  };
}

export default useOpenTrades;
