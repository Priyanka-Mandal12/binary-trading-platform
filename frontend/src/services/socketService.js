import { io } from 'socket.io-client';
import { SOCKET_CONFIG } from '../constants/config';

let marketSocket = null;

export const createMarketSocket = () => {
  if (!marketSocket) {
    const socketUrl =
      SOCKET_CONFIG.url ||
      (typeof window !== 'undefined' ? window.location.origin : undefined);

    marketSocket = io(socketUrl, {
      path: '/socket.io',
      autoConnect: false,
      transports: ['websocket', 'polling'],
      withCredentials: true,
      reconnection: SOCKET_CONFIG.reconnection,
      reconnectionAttempts: SOCKET_CONFIG.reconnectionAttempts,
      reconnectionDelay: SOCKET_CONFIG.reconnectionDelay,
      reconnectionDelayMax: SOCKET_CONFIG.reconnectionDelayMax,
    });
  }

  return marketSocket;
};

export const disconnectMarketSocket = () => {
  if (marketSocket) {
    marketSocket.disconnect();
    marketSocket.removeAllListeners();
    marketSocket = null;
  }
};

export default createMarketSocket;

