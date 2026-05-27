import api from './api';
import { Alert, AlertStats, PaginatedResponse } from '@/types';

export const alertsService = {
  getAll: (params?: Record<string, unknown>): Promise<PaginatedResponse<Alert>> =>
    api.get('/alerts', { params }).then(r => r.data),
  getStats: (): Promise<AlertStats> =>
    api.get('/alerts/stats').then(r => r.data),
  getByDay: (days?: number): Promise<{ date: string; count: number }[]> =>
    api.get('/alerts/by-day', { params: { days } }).then(r => r.data),
  resolve: (id: string) =>
    api.patch(`/alerts/${id}/resolve`).then(r => r.data),
  acknowledge: (id: string) =>
    api.patch(`/alerts/${id}/acknowledge`).then(r => r.data),
};
