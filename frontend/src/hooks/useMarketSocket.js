import { useEffect, useState } from 'react';
import { createMarketSocket } from '../services/socketService';

function useMarketSocket() {
  const [socket, setSocket] = useState(null);
  const [status, setStatus] = useState('disconnected');
  const [error, setError] = useState(null);

  useEffect(() => {
    const marketSocket = createMarketSocket();

    setSocket(marketSocket);
    setStatus('connecting');

    marketSocket.on('connect', () => {
      setStatus('connected');
      setError(null);
    });

    marketSocket.on('disconnect', () => {
      setStatus('disconnected');
    });

    marketSocket.on('connect_error', (connectionError) => {
      setStatus('error');
      setError(connectionError.message);
    });

    marketSocket.connect();

    return () => {
      marketSocket.removeAllListeners();
      marketSocket.disconnect();
    };
  }, []);

  return {
    socket,
    status,
    error,
    isConnected: status === 'connected',
  };
}

export default useMarketSocket;
