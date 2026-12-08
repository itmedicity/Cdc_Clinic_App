import { io } from 'socket.io-client';
import { API_URL, WS_URL } from '../Views/Constant/Static';

const socketHost = WS_URL || (API_URL ? API_URL.replace(/\/api\/?$/, '') : 'http://localhost:7000');

export const socket = io(socketHost, {
  autoConnect: true,
  transports: ['websocket', 'polling']
});
