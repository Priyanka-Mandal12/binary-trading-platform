import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectLivePrice, updateMarketPrice } from '../store/slices/marketSlice';
import useMarketSocket from './useMarketSocket';

function useLivePrice(asset, eventName = 'market:price') {
  const dispatch = useDispatch();
  const { socket, status, error: connectionError } = useMarketSocket();
  const marketPrice = useSelector(selectLivePrice(asset));

  useEffect(() => {
    if (!socket || !asset) return;

    const handlePriceUpdate = (data) => {
      if (!data || data.asset !== asset) return;
      const price = Number(data.price);
      if (!Number.isFinite(price)) return;

      dispatch(updateMarketPrice({
        asset,
        price,
        timestamp: data.timestamp ?? Date.now(),
      }));
    };

    socket.on(eventName, handlePriceUpdate);
    return () => socket.off(eventName, handlePriceUpdate);
  }, [socket, asset, eventName, dispatch]);

  return {
    ...marketPrice,
    loading: status === 'connecting' || (status === 'connected' && marketPrice.price === null),
    connected: status === 'connected',
    status,
    error: connectionError,
  };
}

export default useLivePrice;
