import { useCallback, useEffect, useState } from 'react';
import accountService from '../services/accountService';

function useAccountBalance() {
  const [balance, setBalance] = useState(null);
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBalance = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await accountService.getBalance();

      setBalance(response.balance ?? null);

      if (response.currency) {
        setCurrency(response.currency);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load account balance.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  return {
    balance,
    currency,
    loading,
    error,
    refreshBalance: fetchBalance,
  };
}

export default useAccountBalance;
