import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAccountBalance } from '../store/slices/accountSlice';

function useAccountBalance() {
  const dispatch = useDispatch();
  const { balance, currency, loading, error } = useSelector((state) => state.account);

  useEffect(() => {
    dispatch(fetchAccountBalance());
  }, [dispatch]);

  return {
    balance,
    currency,
    loading,
    error,
    refreshBalance: () => dispatch(fetchAccountBalance()),
  };
}

export default useAccountBalance;
