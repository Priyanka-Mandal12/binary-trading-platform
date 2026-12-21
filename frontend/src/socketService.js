import { io } from 'socket.io-client';

let marketSocket = null;

export const createMarketSocket = () => {
  if (!marketSocket) {
    marketSocket = io(import.meta.env.VITE_API_BASE_URL || window.location.origin, {
      path: '/socket.io',
      autoConnect: false,
      transports: ['websocket', 'polling'],
      withCredentials: true,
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
