
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000/notifications';

export const notificationSocket: Socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ['websocket', 'polling'],
});
