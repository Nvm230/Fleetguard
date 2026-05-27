import { MaintenanceType, MaintenanceStatus, AlertSeverity } from '@prisma/client';
export declare class CreateMaintenanceDto {
    vehicleId: string;
    userId: string;
    type: MaintenanceType;
    status?: MaintenanceStatus;
    system: string;
    description: string;
    severity: AlertSeverity;
    scheduledDate: string;
    completedDate?: string;
    observations?: string;
    cost?: number;
}
