import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createMarketSocket } from '../services/socketService';
import {
  setMarketSocketStatus,
  setMarketSocketError,
} from '../store/slices/marketSlice';
import {
  setAccountBalance,
  setAccountCurrency,
} from '../store/slices/accountSlice';
import { updateExposureSnapshot } from '../store/slices/exposureSlice';
import { SOCKET_EVENTS } from '../constants/backendContract';

// Create one shared socket instance. The connection is started by the hook effect.
const sharedMarketSocket = createMarketSocket();

let activeSocketUsers = 0;

function useMarketSocket() {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.market.socket);

  useEffect(() => {
    const marketSocket = sharedMarketSocket;
    activeSocketUsers += 1;

    const handleConnect = () => {
      dispatch(setMarketSocketStatus('connected'));
    };

    const handleDisconnect = () => {
      dispatch(setMarketSocketStatus('disconnected'));
    };

    const handleError = (connectionError) => {
      dispatch(setMarketSocketError(connectionError.message || 'Socket connection failed.'));
    };

    const handleAccountBalance = (data) => {
      if (!data || typeof data !== 'object') return;

      const balance = Number(data.balance);
      if (!Number.isFinite(balance)) return;

      dispatch(setAccountBalance(balance));

      if (typeof data.currency === 'string' && data.currency.trim()) {
        dispatch(setAccountCurrency(data.currency));
      }
    };

    const handleExposureUpdate = (data) => {
      if (!data || typeof data !== 'object') return;
      dispatch(updateExposureSnapshot(data));
    };

    marketSocket.on('connect', handleConnect);
    marketSocket.on('disconnect', handleDisconnect);
    marketSocket.on('connect_error', handleError);
    marketSocket.on(SOCKET_EVENTS.ACCOUNT_BALANCE, handleAccountBalance);
    marketSocket.on(SOCKET_EVENTS.EXPOSURE_UPDATE, handleExposureUpdate);

    if (marketSocket.connected) {
      handleConnect();
    } else {
      dispatch(setMarketSocketStatus('connecting'));
      marketSocket.connect();
    }

    return () => {
      marketSocket.off('connect', handleConnect);
      marketSocket.off('disconnect', handleDisconnect);
      marketSocket.off('connect_error', handleError);
      marketSocket.off(SOCKET_EVENTS.ACCOUNT_BALANCE, handleAccountBalance);
      marketSocket.off(SOCKET_EVENTS.EXPOSURE_UPDATE, handleExposureUpdate);

      activeSocketUsers = Math.max(0, activeSocketUsers - 1);

      if (activeSocketUsers === 0) {
        marketSocket.disconnect();
        dispatch(setMarketSocketStatus('disconnected'));
      }
    };
  }, [dispatch]);

  return {
    socket: sharedMarketSocket,
    status,
    error,
    isConnected: status === 'connected',
  };
}

export default useMarketSocket;
