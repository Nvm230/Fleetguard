import { VehicleStatus } from '@prisma/client';
export declare class CreateVehicleDto {
    code: string;
    plate: string;
    site: string;
    model: string;
    brand: string;
    year: number;
    horometer?: number;
    mileage?: number;
    status?: VehicleStatus;
    observations?: string;
}
