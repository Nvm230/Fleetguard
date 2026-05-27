import { VehicleStatus } from '@prisma/client';
export declare class QueryVehicleDto {
    search?: string;
    status?: VehicleStatus;
    site?: string;
    page?: number;
    limit?: number;
}
