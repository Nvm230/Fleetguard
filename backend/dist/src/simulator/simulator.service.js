"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SimulatorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SimulatorService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../prisma/prisma.service");
const telemetry_service_1 = require("../telemetry/telemetry.service");
const client_1 = require("@prisma/client");
let SimulatorService = SimulatorService_1 = class SimulatorService {
    prisma;
    telemetryService;
    logger = new common_1.Logger(SimulatorService_1.name);
    isRunning = true;
    vehicleStates = new Map();
    constructor(prisma, telemetryService) {
        this.prisma = prisma;
        this.telemetryService = telemetryService;
    }
    toggle(status) {
        this.isRunning = status;
        this.logger.log(`Simulator is now ${this.isRunning ? 'RUNNING' : 'STOPPED'}`);
        return this.isRunning;
    }
    getStatus() {
        return this.isRunning;
    }
    async handleInterval() {
        if (!this.isRunning)
            return;
        try {
            const vehicles = await this.prisma.vehicle.findMany({
                where: {
                    isDeleted: false,
                    status: { not: client_1.VehicleStatus.INACTIVE },
                },
            });
            if (vehicles.length === 0)
                return;
            for (const vehicle of vehicles) {
                if (!this.vehicleStates.has(vehicle.id)) {
                    this.vehicleStates.set(vehicle.id, {
                        mileage: vehicle.mileage || 15000,
                        horometer: vehicle.horometer || 500,
                        fuelLevel: 80 - Math.random() * 30,
                    });
                }
                const state = this.vehicleStates.get(vehicle.id);
                const isOffline = vehicle.status === client_1.VehicleStatus.OFFLINE;
                const isMaintenance = vehicle.status === client_1.VehicleStatus.MAINTENANCE;
                const isAlert = vehicle.status === client_1.VehicleStatus.ALERT;
                let rpm = 0;
                let speed = 0;
                let temperature = 70 + Math.random() * 10;
                let pressure = 34 + Math.random() * 4;
                let fuelConsumption = 0;
                const faultCodes = [];
                if (!isMaintenance && !isOffline) {
                    rpm = 1200 + Math.random() * 800;
                    speed = 20 + Math.random() * 45;
                    temperature = 80 + Math.random() * 15;
                    fuelConsumption = 12 + Math.random() * 8;
                    state.fuelLevel -= (fuelConsumption / 720);
                    if (state.fuelLevel < 5) {
                        state.fuelLevel = 95;
                    }
                    state.horometer += 5 / 3600;
                    state.mileage += (speed * 5) / 3600;
                }
                else if (isMaintenance) {
                    rpm = 600 + Math.random() * 200;
                    speed = 0;
                    temperature = 60 + Math.random() * 10;
                    fuelConsumption = 2 + Math.random() * 2;
                    state.fuelLevel -= (fuelConsumption / 720);
                    state.horometer += 5 / 3600;
                }
                if (isAlert || (Math.random() < 0.05 && vehicle.code === 'CAM-004')) {
                    temperature = 106 + Math.random() * 5;
                    rpm = 2800 + Math.random() * 300;
                    faultCodes.push('ERR-TEMP-102');
                }
                if (!isMaintenance && !isOffline && Math.random() < 0.01) {
                    const codes = ['ERR-ENG-401', 'ERR-SYS-902', 'ERR-HYD-503'];
                    faultCodes.push(codes[Math.floor(Math.random() * codes.length)]);
                }
                const telemetryDto = {
                    vehicleId: vehicle.id,
                    rpm: Math.round(rpm * 10) / 10,
                    temperature: Math.round(temperature * 10) / 10,
                    speed: Math.round(speed * 10) / 10,
                    fuelLevel: Math.round(state.fuelLevel * 10) / 10,
                    fuelConsumption: Math.round(fuelConsumption * 10) / 10,
                    pressure: Math.round(pressure * 10) / 10,
                    mileage: Math.round(state.mileage * 10) / 10,
                    horometer: Math.round(state.horometer * 100) / 100,
                    faultCodes,
                    latitude: -15.4 + Math.random() * 0.1,
                    longitude: -74.8 + Math.random() * 0.1,
                    timestamp: new Date().toISOString(),
                };
                await this.telemetryService.create(telemetryDto);
            }
        }
        catch (error) {
            this.logger.error('Error during telemetry simulation:', error);
        }
    }
};
exports.SimulatorService = SimulatorService;
__decorate([
    (0, schedule_1.Interval)(5000),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SimulatorService.prototype, "handleInterval", null);
exports.SimulatorService = SimulatorService = SimulatorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        telemetry_service_1.TelemetryService])
], SimulatorService);
//# sourceMappingURL=simulator.service.js.map