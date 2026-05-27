import { PrismaService } from '../prisma/prisma.service';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';
import { AlertsService } from '../alerts/alerts.service';
import { WebsocketGateway } from '../websocket/websocket.gateway';
export declare class TelemetryService {
    private prisma;
    private alertsService;
    private wsGateway;
    private readonly THRESHOLDS;
    constructor(prisma: PrismaService, alertsService: AlertsService, wsGateway: WebsocketGateway);
    create(dto: CreateTelemetryDto): Promise<{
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
    getDashboardStats(): Promise<{
        avgFuelConsumption: number;
        avgTemperature: number;
        avgSpeed: number;
        dataPoints: number;
    }>;
    private checkThresholds;
}
