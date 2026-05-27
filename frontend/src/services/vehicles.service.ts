import api from './api';
import { Vehicle, PaginatedResponse, VehicleStats } from '@/types';

export const vehiclesService = {
  getAll: (params?: Record<string, unknown>): Promise<PaginatedResponse<Vehicle>> =>
    api.get('/vehicles', { params }).then(r => r.data),
  getOne: (id: string): Promise<Vehicle> =>
    api.get(`/vehicles/${id}`).then(r => r.data),
  getStats: (): Promise<VehicleStats> =>
    api.get('/vehicles/stats').then(r => r.data),
  create: (data: Partial<Vehicle>): Promise<Vehicle> =>
    api.post('/vehicles', data).then(r => r.data),
  update: (id: string, data: Partial<Vehicle>): Promise<Vehicle> =>
    api.patch(`/vehicles/${id}`, data).then(r => r.data),
  delete: (id: string) =>
    api.delete(`/vehicles/${id}`).then(r => r.data),
};
