import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createMarketSocket } from '../services/socketService';
import {
  setMarketSocketStatus,
  setMarketSocketError,
  updateMarketCandle,
} from '../store/slices/marketSlice';
import {
  setAccountBalance,
  setAccountCurrency,
} from '../store/slices/accountSlice';
import { updateExposureSnapshot } from '../store/slices/exposureSlice';
import { SOCKET_EVENTS } from '../constants/backendContract';
import { normalizeTrade } from '../services/tradeService';
import { receiveTradeUpdate, receiveTradeSettled } from '../store/slices/tradingSlice';

const sharedMarketSocket = createMarketSocket();

let activeSocketUsers = 0;

function useMarketSocket() {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.market.socket);
  const selectedMarket = useSelector((state) => state.market.selectedMarket);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    const marketSocket = sharedMarketSocket;

    if (!isAuthenticated) {
      if (activeSocketUsers === 0 && marketSocket.connected) {
        marketSocket.disconnect();
      }

      dispatch(setMarketSocketStatus('disconnected'));
      return undefined;
    }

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

    const handleCandleUpdate = (data) => {
      if (!data || typeof data !== 'object') return;
      dispatch(updateMarketCandle(data));
    };

    const handleTradeUpdate = (data) => {
      const trade = normalizeTrade(data?.trade ?? data);
      if (!trade?.id) return;
      dispatch(receiveTradeUpdate(trade));
    };

    const handleTradeSettled = (data) => {
      const trade = normalizeTrade(data?.trade ?? data);
      if (!trade?.id) return;
      dispatch(receiveTradeSettled(trade));
    };

    marketSocket.on('connect', handleConnect);
    marketSocket.on('disconnect', handleDisconnect);
    marketSocket.on('connect_error', handleError);
    marketSocket.on(SOCKET_EVENTS.ACCOUNT_BALANCE, handleAccountBalance);
    marketSocket.on(SOCKET_EVENTS.EXPOSURE_UPDATE, handleExposureUpdate);
    marketSocket.on(SOCKET_EVENTS.MARKET_CANDLE, handleCandleUpdate);
    marketSocket.on(SOCKET_EVENTS.TRADE_UPDATE, handleTradeUpdate);
    marketSocket.on(SOCKET_EVENTS.TRADE_SETTLED, handleTradeSettled);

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
      marketSocket.off(SOCKET_EVENTS.MARKET_CANDLE, handleCandleUpdate);
      marketSocket.off(SOCKET_EVENTS.TRADE_UPDATE, handleTradeUpdate);
      marketSocket.off(SOCKET_EVENTS.TRADE_SETTLED, handleTradeSettled);

      activeSocketUsers = Math.max(0, activeSocketUsers - 1);

      if (activeSocketUsers === 0) {
        marketSocket.disconnect();
        dispatch(setMarketSocketStatus('disconnected'));
      }
    };
  }, [dispatch, isAuthenticated]);

  return {
    socket: sharedMarketSocket,
    status,
    error,
    selectedMarket,
    isConnected: status === 'connected',
  };
}

export default useMarketSocket;
