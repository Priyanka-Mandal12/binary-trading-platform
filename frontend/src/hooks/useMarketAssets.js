import { useCallback, useEffect, useState } from 'react';
import marketService from '../services/marketService';

function useMarketAssets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await marketService.getAssets();

      if (!Array.isArray(response?.assets)) {
        throw new Error('Invalid market assets data received from the API.');
      }

      setAssets(response.assets);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Unable to load available trading assets.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  return {
    assets,
    loading,
    error,
    refreshAssets: fetchAssets,
  };
}

export default useMarketAssets;
