import { useCallback, useEffect, useState } from 'react';
import demoMarketService from '../services/demoMarketService';

function useMarketData(asset, timeframe) {
  const [candles, setCandles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCandles = useCallback(async () => {
    if (!asset || !timeframe) return;

    setLoading(true);
    setError(null);

    try {
      const response = await demoMarketService.getCandles({
        asset,
        timeframe,
      });

      if (!Array.isArray(response?.candles)) {
        throw new Error('Invalid demo candle data.');
      }

      setCandles(response.candles);
    } catch (err) {
      setError(err.message || 'Unable to load demo market data.');
      setCandles([]);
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
