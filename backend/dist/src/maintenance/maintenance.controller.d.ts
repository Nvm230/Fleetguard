import { MaintenanceService } from './maintenance.service';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto';
export declare class MaintenanceController {
    private readonly maintenanceService;
    constructor(maintenanceService: MaintenanceService);
    create(createDto: CreateMaintenanceDto): Promise<{
        user: {
            email: string;
            name: string;
        };
        vehicle: {
            code: string;
            plate: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MaintenanceStatus;
        observations: string | null;
        completedDate: Date | null;
        type: import(".prisma/client").$Enums.MaintenanceType;
        system: string;
        description: string;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        scheduledDate: Date;
        cost: number | null;
        vehicleId: string;
        userId: string;
    }>;
    getStats(): Promise<{
        scheduled: number;
        inProgress: number;
        completed: number;
        cancelled: number;
        total: number;
    }>;
    findAll(vehicleId?: string, status?: string, type?: string, page?: number, limit?: number): Promise<{
        data: ({
            user: {
                name: string;
            };
            vehicle: {
                code: string;
                plate: string;
                site: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MaintenanceStatus;
            observations: string | null;
            completedDate: Date | null;
            type: import(".prisma/client").$Enums.MaintenanceType;
            system: string;
            description: string;
            severity: import(".prisma/client").$Enums.AlertSeverity;
            scheduledDate: Date;
            cost: number | null;
            vehicleId: string;
            userId: string;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<{
        user: {
            email: string;
            name: string;
        };
        vehicle: {
            code: string;
            plate: string;
            site: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MaintenanceStatus;
        observations: string | null;
        completedDate: Date | null;
        type: import(".prisma/client").$Enums.MaintenanceType;
        system: string;
        description: string;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        scheduledDate: Date;
        cost: number | null;
        vehicleId: string;
        userId: string;
    }>;
    update(id: string, updateDto: UpdateMaintenanceDto): Promise<{
        user: {
            name: string;
        };
        vehicle: {
            code: string;
            plate: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MaintenanceStatus;
        observations: string | null;
        completedDate: Date | null;
        type: import(".prisma/client").$Enums.MaintenanceType;
        system: string;
        description: string;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        scheduledDate: Date;
        cost: number | null;
        vehicleId: string;
        userId: string;
    }>;
    complete(id: string, body: {
        observations?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MaintenanceStatus;
        observations: string | null;
        completedDate: Date | null;
        type: import(".prisma/client").$Enums.MaintenanceType;
        system: string;
        description: string;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        scheduledDate: Date;
        cost: number | null;
        vehicleId: string;
        userId: string;
    }>;
}
