import api from './api';
import { Telemetry, TelemetryStats } from '@/types';

export const telemetryService = {
  getByVehicle: (vehicleId: string, params?: Record<string, unknown>): Promise<Telemetry[]> =>
    api.get(`/telemetry/vehicle/${vehicleId}`, { params }).then(r => r.data),
  getLatest: (vehicleId: string): Promise<Telemetry | null> =>
    api.get(`/telemetry/vehicle/${vehicleId}/latest`).then(r => r.data),
  getDashboardStats: (): Promise<TelemetryStats> =>
    api.get('/telemetry/stats/dashboard').then(r => r.data),
};
