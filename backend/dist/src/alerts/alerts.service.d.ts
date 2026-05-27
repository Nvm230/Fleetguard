import { PrismaService } from '../prisma/prisma.service';
import { WebsocketGateway } from '../websocket/websocket.gateway';
export declare class AlertsService {
    private prisma;
    private wsGateway;
    private recentAlerts;
    private readonly ALERT_COOLDOWN;
    constructor(prisma: PrismaService, wsGateway: WebsocketGateway);
    createAlert(vehicleId: string, type: string, severity: string, message: string, value?: number, threshold?: number): Promise<({
        vehicle: {
            code: string;
            plate: string;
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
    }) | null>;
    findAll(query: any): Promise<{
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
    getStats(): Promise<{
        total: number;
        active: number;
        critical: number;
        high: number;
    }>;
    getAlertsByDay(days?: number): Promise<{
        date: string;
        count: number;
    }[]>;
}
