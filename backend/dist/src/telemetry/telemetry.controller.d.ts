import { TelemetryService } from './telemetry.service';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';
export declare class TelemetryController {
    private readonly telemetryService;
    constructor(telemetryService: TelemetryService);
    create(createTelemetryDto: CreateTelemetryDto): Promise<{
        id: string;
        horometer: number;
        mileage: number;
        vehicleId: string;
        rpm: number;
        temperature: number;
        speed: number;
        fuelLevel: number;
        fuelConsumption: number;
        pressure: number;
        faultCodes: string[];
        latitude: number | null;
        longitude: number | null;
        timestamp: Date;
    }>;
    getDashboardStats(): Promise<{
        avgFuelConsumption: number;
        avgTemperature: number;
        avgSpeed: number;
        dataPoints: number;
    }>;
    findByVehicle(vehicleId: string, startDate?: string, endDate?: string, limit?: number): Promise<{
        id: string;
        horometer: number;
        mileage: number;
        vehicleId: string;
        rpm: number;
        temperature: number;
        speed: number;
        fuelLevel: number;
        fuelConsumption: number;
        pressure: number;
        faultCodes: string[];
        latitude: number | null;
        longitude: number | null;
        timestamp: Date;
    }[]>;
    getLatest(vehicleId: string): Promise<{
        id: string;
        horometer: number;
        mileage: number;
        vehicleId: string;
        rpm: number;
        temperature: number;
        speed: number;
        fuelLevel: number;
        fuelConsumption: number;
        pressure: number;
        faultCodes: string[];
        latitude: number | null;
        longitude: number | null;
        timestamp: Date;
    } | null>;
}
