import { SimulatorService } from './simulator.service';
export declare class SimulatorController {
    private readonly simulatorService;
    constructor(simulatorService: SimulatorService);
    getStatus(): {
        running: boolean;
    };
    start(): {
        message: string;
        running: boolean;
    };
    stop(): {
        message: string;
        running: boolean;
    };
}
