import { AlertsService } from './alerts.service';
export declare class AlertsController {
    private alertsService;
    constructor(alertsService: AlertsService);
    findAll(q: any): Promise<{
        data: ({
            vehicle: {
                code: string;
                plate: string;
                site: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.AlertStatus;
            type: string;
            severity: import(".prisma/client").$Enums.AlertSeverity;
            vehicleId: string;
            message: string;
            value: number | null;
            threshold: number | null;
            resolvedAt: Date | null;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getStats(): Promise<{
        total: number;
        active: number;
        critical: number;
        high: number;
    }>;
    getByDay(days?: string): Promise<{
        date: string;
        count: number;
    }[]>;
    resolve(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.AlertStatus;
        type: string;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        vehicleId: string;
        message: string;
        value: number | null;
        threshold: number | null;
        resolvedAt: Date | null;
    }>;
    acknowledge(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.AlertStatus;
        type: string;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        vehicleId: string;
        message: string;
        value: number | null;
        threshold: number | null;
        resolvedAt: Date | null;
    }>;
}
