import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectLivePrice, updateMarketPrice } from '../store/slices/marketSlice';
import useMarketSocket from './useMarketSocket';
import { SOCKET_EVENTS } from '../constants/backendContract';

const normalizeAsset = (asset) =>
  String(asset || '').replace(/[\x2f\s_-]/g, '').toUpperCase();

function useLivePrice(asset, eventName = SOCKET_EVENTS.MARKET_PRICE) {
  const dispatch = useDispatch();
  const { socket, status, error: connectionError } = useMarketSocket();
  const marketPrice = useSelector(selectLivePrice(asset));

  useEffect(() => {
    if (!socket || !asset) return undefined;

    const handlePriceUpdate = (data) => {
      if (!data || normalizeAsset(data.asset) !== normalizeAsset(asset)) return;

      const price = Number(data.price);
      if (!Number.isFinite(price) || price <= 0) return;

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
