'use client';
import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useTelemetryStore } from '@/store/telemetry.store';
import toast from 'react-hot-toast';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

let globalSocket: Socket | null = null;

export function useSocket() {
  const { setLatestTelemetry, addRecentAlert } = useTelemetryStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!globalSocket) {
      globalSocket = io(`${WS_URL}/fleet`, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
      });
    }
    socketRef.current = globalSocket;

    const socket = socketRef.current;

    socket.on('connect', () => console.log('🔌 WebSocket connected'));
    socket.on('disconnect', () => console.log('🔌 WebSocket disconnected'));

    socket.on('telemetry-global', (data: Record<string, unknown> & { vehicleId: string }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setLatestTelemetry(data.vehicleId, data as any);
    });

    socket.on('alert', (alert: Record<string, unknown> & { severity: string; message: string }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      addRecentAlert(alert as any);
      if (alert.severity === 'CRITICAL') {
        toast.error(
          (t) => (
            <div onClick={() => toast.dismiss(t.id)} className="cursor-pointer font-medium select-none w-full h-full">
              🚨 CRÍTICO: {alert.message}
            </div>
          ),
          { duration: 8000 }
        );
      } else if (alert.severity === 'HIGH') {
        toast(
          (t) => (
            <div onClick={() => toast.dismiss(t.id)} className="cursor-pointer font-medium select-none w-full h-full">
              ⚠️ {alert.message}
            </div>
          ),
          { duration: 5000, icon: '🔴' }
        );
      }
    });

    return () => {
      socket.off('telemetry-global');
      socket.off('alert');
      socket.off('connect');
      socket.off('disconnect');
    };
  }, [setLatestTelemetry, addRecentAlert]);

  return socketRef.current;
}
