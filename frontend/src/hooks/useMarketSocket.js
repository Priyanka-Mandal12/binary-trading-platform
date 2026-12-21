import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createMarketSocket } from '../socketService';
import {
  setMarketSocketStatus,
  setMarketSocketError,
} from '../store/slices/marketSlice';

let activeSocketUsers = 0;

function useMarketSocket() {
  const dispatch = useDispatch();
  const [socket, setSocket] = useState(null);

  const { status, error } = useSelector((state) => state.market.socket);

  useEffect(() => {
    const marketSocket = createMarketSocket();
    activeSocketUsers += 1;

    const handleConnect = () => {
      dispatch(setMarketSocketStatus('connected'));
    };

    const handleDisconnect = () => {
      dispatch(setMarketSocketStatus('disconnected'));
    };

    const handleError = (connectionError) => {
      dispatch(setMarketSocketError(connectionError.message));
    };

    marketSocket.on('connect', handleConnect);
    marketSocket.on('disconnect', handleDisconnect);
    marketSocket.on('connect_error', handleError);

    setSocket(marketSocket);

    if (!marketSocket.connected) {
      dispatch(setMarketSocketStatus('connecting'));
      marketSocket.connect();
    }

    return () => {
      marketSocket.off('connect', handleConnect);
      marketSocket.off('disconnect', handleDisconnect);
      marketSocket.off('connect_error', handleError);

      activeSocketUsers = Math.max(0, activeSocketUsers - 1);

      if (activeSocketUsers === 0) {
        marketSocket.disconnect();
        dispatch(setMarketSocketStatus('disconnected'));
      }
    };
  }, [dispatch]);

  return {
    socket,
    status,
    error,
    isConnected: status === 'connected',
  };
}

export default useMarketSocket;
