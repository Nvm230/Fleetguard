export type Role = 'ADMIN' | 'SUPERVISOR' | 'TECHNICIAN';
export type VehicleStatus = 'ACTIVE' | 'MAINTENANCE' | 'ALERT' | 'OFFLINE' | 'INACTIVE';
export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';
export type MaintenanceType = 'PREVENTIVE' | 'CORRECTIVE' | 'PREDICTIVE' | 'EMERGENCY';
export type MaintenanceStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface Vehicle {
  id: string;
  code: string;
  plate: string;
  site: string;
  model: string;
  brand: string;
  year: number;
  horometer: number;
  mileage: number;
  status: VehicleStatus;
  observations?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Telemetry {
  id: string;
  vehicleId: string;
  rpm: number;
  temperature: number;
  speed: number;
  fuelLevel: number;
  fuelConsumption: number;
  pressure: number;
  mileage: number;
  horometer: number;
  faultCodes: string[];
  latitude?: number;
  longitude?: number;
  timestamp: string;
}

export interface Alert {
  id: string;
  vehicleId: string;
  vehicle?: { code: string; plate: string; site: string };
  type: string;
  severity: AlertSeverity;
  status: AlertStatus;
  message: string;
  value?: number;
  threshold?: number;
  resolvedAt?: string;
  createdAt: string;
}

export interface Maintenance {
  id: string;
  vehicleId: string;
  vehicle?: { code: string; plate: string; site: string };
  userId: string;
  user?: { name: string };
  type: MaintenanceType;
  status: MaintenanceStatus;
  system: string;
  description: string;
  severity: AlertSeverity;
  scheduledDate: string;
  completedDate?: string;
  observations?: string;
  cost?: number;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface VehicleStats {
  total: number;
  active: number;
  maintenance: number;
  alert: number;
  offline: number;
}

export interface AlertStats {
  total: number;
  active: number;
  critical: number;
  high: number;
}

export interface TelemetryStats {
  avgFuelConsumption: number;
  avgTemperature: number;
  avgSpeed: number;
  dataPoints: number;
}
