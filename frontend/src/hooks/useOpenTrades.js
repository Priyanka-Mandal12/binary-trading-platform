import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOpenTrades } from '../store/slices/tradingSlice';

function useOpenTrades() {
  const dispatch = useDispatch();

  const {
    remoteOpenTrades,
    openTradesLoading,
    openTradesError,
  } = useSelector((state) => state.trading);

  useEffect(() => {
    dispatch(fetchOpenTrades());
  }, [dispatch]);

  return {
    trades: remoteOpenTrades,
    loading: openTradesLoading,
    error: openTradesError,
    refreshTrades: () => dispatch(fetchOpenTrades()),
  };
}

export default useOpenTrades;
