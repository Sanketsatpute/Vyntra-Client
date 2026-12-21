import { io, Socket } from 'socket.io-client';

const SOCKET_URL = `${import.meta.env.VITE_API_URL}/notifications`;

export const notificationSocket: Socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ['websocket', 'polling'],
});