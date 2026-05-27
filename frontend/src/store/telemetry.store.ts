import { create } from 'zustand';
import { Telemetry, Alert } from '@/types';

interface TelemetryState {
  latestByVehicle: Record<string, Telemetry>;
  recentAlerts: Alert[];
  setLatestTelemetry: (vehicleId: string, data: Telemetry) => void;
  addRecentAlert: (alert: Alert) => void;
}

export const useTelemetryStore = create<TelemetryState>((set) => ({
  latestByVehicle: {},
  recentAlerts: [],
  setLatestTelemetry: (vehicleId, data) =>
    set((s) => ({ latestByVehicle: { ...s.latestByVehicle, [vehicleId]: data } })),
  addRecentAlert: (alert) =>
    set((s) => ({ recentAlerts: [alert, ...s.recentAlerts].slice(0, 50) })),
}));
