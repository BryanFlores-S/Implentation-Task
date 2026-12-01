import type { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';

export interface AppointmentStatusEvent {
  event: 'APPOINTMENT_STATUS_UPDATED';
  payload: {
    appointmentId: string;
    userId: string;
    status: string;
    message: string;
    timestamp: string;
  };
}

let wss: WebSocketServer | null = null;

export function initWebSocketServer(server: HttpServer): WebSocketServer {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (socket) => {
    socket.send(
      JSON.stringify({
        event: 'WS_CONNECTED',
        payload: {
          message: 'Connected to Centralis real-time notifications',
          timestamp: new Date().toISOString(),
        },
      })
    );

    socket.on('error', (err) => {
      console.error('[WebSocket Client Error]', err.message);
    });
  });

  console.log('WebSocket server initialized at ws://localhost:4000/ws');
  return wss;
}

export function broadcastAppointmentUpdate(
  payload: AppointmentStatusEvent['payload']
): void {
  if (!wss) return;

  const message: AppointmentStatusEvent = {
    event: 'APPOINTMENT_STATUS_UPDATED',
    payload,
  };
  const serialized = JSON.stringify(message);

  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(serialized);
    }
  }
}
