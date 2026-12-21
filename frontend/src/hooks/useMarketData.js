import { useCallback, useEffect, useState } from 'react';
import marketService from '../services/marketService';

function useMarketData(asset, timeframe) {
  const [candles, setCandles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCandles = useCallback(async () => {
    if (!asset || !timeframe) return;

    setLoading(true);
    setError(null);

    try {
      const response = await marketService.getCandles({
        asset,
        timeframe,
      });

      if (!Array.isArray(response?.candles)) {
        throw new Error('Invalid candle data received from the API.');
      }

      setCandles(response.candles);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load market data.');
    } finally {
      setLoading(false);
    }
  }, [asset, timeframe]);

  useEffect(() => {
    fetchCandles();
  }, [fetchCandles]);

  return {
    candles,
    loading,
    error,
    refreshCandles: fetchCandles,
  };
}

export default useMarketData;
