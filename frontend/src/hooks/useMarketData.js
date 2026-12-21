import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMarketCandles } from '../store/slices/marketSlice';

function useMarketData(asset, timeframe) {
  const dispatch = useDispatch();
  const { candles, candlesLoading, candlesError, selectedMarket } = useSelector(
    (state) => state.market
  );

  const refreshCandles = useCallback(() => {
    if (asset && timeframe) {
      return dispatch(fetchMarketCandles({ asset, timeframe }));
    }
  }, [dispatch, asset, timeframe]);

  useEffect(() => {
    refreshCandles();
  }, [refreshCandles]);

  const isCurrentMarket =
    selectedMarket?.asset === asset &&
    selectedMarket?.timeframe === timeframe;

  return {
    candles: isCurrentMarket ? candles : [],
    loading: candlesLoading,
    error: candlesError,
    refreshCandles,
  };
}

export default useMarketData;
