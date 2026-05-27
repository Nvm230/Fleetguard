export declare class CreateTelemetryDto {
    vehicleId: string;
    rpm: number;
    temperature: number;
    speed: number;
    fuelLevel: number;
    fuelConsumption: number;
    pressure: number;
    mileage: number;
    horometer: number;
    faultCodes?: string[];
    latitude?: number;
    longitude?: number;
    timestamp?: string;
}
