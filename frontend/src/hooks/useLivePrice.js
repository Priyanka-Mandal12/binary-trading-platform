import { useEffect, useState } from 'react';
import useMarketSocket from './useMarketSocket';

function useLivePrice(asset, eventName = 'market:price') {
  const { socket, status, error: connectionError } = useMarketSocket();

  const [price, setPrice] = useState(null);
  const [previousPrice, setPreviousPrice] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setPrice(null);
    setPreviousPrice(null);
    setLastUpdated(null);
    setError(null);
  }, [asset]);

  useEffect(() => {
    if (!socket || !asset) return;

    const handlePriceUpdate = (data) => {
      if (!data || data.asset !== asset) return;

      const nextPrice = Number(data.price);

      if (!Number.isFinite(nextPrice)) return;

      setPrice((currentPrice) => {
        if (currentPrice !== null) {
          setPreviousPrice(currentPrice);
        }

        return nextPrice;
      });

      setLastUpdated(data.timestamp ?? Date.now());
      setError(null);
    };

    socket.on(eventName, handlePriceUpdate);

    return () => {
      socket.off(eventName, handlePriceUpdate);
    };
  }, [socket, asset, eventName]);

  return {
    price,
    previousPrice,
    lastUpdated,
    loading: status === 'connecting' || (status === 'connected' && price === null),
    connected: status === 'connected',
    status,
    error: error || connectionError,
  };
}

export default useLivePrice;
