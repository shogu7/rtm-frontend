import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
let currentUrl: string | null = null;

export function getSocket(serverUrl: string): Socket {
  // If serverUrl changes, recreate the socket cleanly
  if (socket && currentUrl && currentUrl !== serverUrl) {
    socket.disconnect();
    socket = null;
  }

  if (!socket) {
    currentUrl = serverUrl;
    socket = io(serverUrl, {
      transports: ['websocket'],
      reconnectionAttempts: 5,
      timeout: 20000,
    });
  }

  return socket;
}
