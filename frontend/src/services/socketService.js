import { io } from 'socket.io-client';
import { SOCKET_CONFIG } from '../constants/config';

const TOKEN_KEY = 'binary-trading-session-token';

let marketSocket = null;

const getSessionToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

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
      auth: { token: getSessionToken() },
      reconnection: SOCKET_CONFIG.reconnection,
      reconnectionAttempts: SOCKET_CONFIG.reconnectionAttempts,
      reconnectionDelay: SOCKET_CONFIG.reconnectionDelay,
      reconnectionDelayMax: SOCKET_CONFIG.reconnectionDelayMax,
    });
  }

  return marketSocket;
};

export const refreshMarketSocketAuth = () => {
  if (!marketSocket) return;

  const token = getSessionToken();
  marketSocket.auth = { token };

  if (marketSocket.connected) {
    marketSocket.disconnect();
  }

  if (token) {
    marketSocket.connect();
  }
};

export const disconnectMarketSocket = () => {
  if (marketSocket) {
    marketSocket.disconnect();
    marketSocket.removeAllListeners();
    marketSocket = null;
  }
};

export default createMarketSocket;
