import { PrismaService } from '../prisma/prisma.service';
import { TelemetryService } from '../telemetry/telemetry.service';
export declare class SimulatorService {
    private prisma;
    private telemetryService;
    private readonly logger;
    private isRunning;
    private vehicleStates;
    constructor(prisma: PrismaService, telemetryService: TelemetryService);
    toggle(status: boolean): boolean;
    getStatus(): boolean;
    handleInterval(): Promise<void>;
}
