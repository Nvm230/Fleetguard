import api from './api';
import { Maintenance, PaginatedResponse } from '@/types';

export const maintenanceService = {
  getAll: (params?: Record<string, unknown>): Promise<PaginatedResponse<Maintenance>> =>
    api.get('/maintenance', { params }).then(r => r.data),
  getOne: (id: string): Promise<Maintenance> =>
    api.get(`/maintenance/${id}`).then(r => r.data),
  getStats: () => api.get('/maintenance/stats').then(r => r.data),
  create: (data: Partial<Maintenance>) =>
    api.post('/maintenance', data).then(r => r.data),
  update: (id: string, data: Partial<Maintenance>) =>
    api.patch(`/maintenance/${id}`, data).then(r => r.data),
  complete: (id: string, observations?: string) =>
    api.patch(`/maintenance/${id}/complete`, { observations }).then(r => r.data),
};
