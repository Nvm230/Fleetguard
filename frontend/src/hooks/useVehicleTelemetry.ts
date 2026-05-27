'use client';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Telemetry } from '@/types';
import { telemetryService } from '@/services/telemetry.service';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

export function useVehicleTelemetry(vehicleId: string, historyLimit = 60) {
  const [latest, setLatest] = useState<Telemetry | null>(null);
  const [history, setHistory] = useState<Telemetry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load initial history
    telemetryService.getByVehicle(vehicleId, { limit: historyLimit }).then((data) => {
      setHistory(data.reverse());
      if (data.length > 0) setLatest(data[data.length - 1]);
      setLoading(false);
    }).catch(() => setLoading(false));

    // Subscribe to real-time
    const socket = io(`${WS_URL}/fleet`, { transports: ['websocket'] });
    socket.emit('subscribe-vehicle', vehicleId);
    socket.on('telemetry', (data: Telemetry) => {
      setLatest(data);
      setHistory(prev => [...prev.slice(-historyLimit + 1), data]);
    });

    return () => {
      socket.emit('unsubscribe-vehicle', vehicleId);
      socket.disconnect();
    };
  }, [vehicleId, historyLimit]);

  return { latest, history, loading };
}
