import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMarketAssets } from '../store/slices/marketSlice';

function useMarketAssets() {
  const dispatch = useDispatch();
  const { assets, assetsLoading, assetsError } = useSelector((state) => state.market);

  useEffect(() => {
    dispatch(fetchMarketAssets());
  }, [dispatch]);

  return {
    assets,
    loading: assetsLoading,
    error: assetsError,
    refreshAssets: () => dispatch(fetchMarketAssets()),
  };
}

export default useMarketAssets;
