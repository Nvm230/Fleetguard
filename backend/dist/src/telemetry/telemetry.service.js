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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const alerts_service_1 = require("../alerts/alerts.service");
const websocket_gateway_1 = require("../websocket/websocket.gateway");
let TelemetryService = class TelemetryService {
    prisma;
    alertsService;
    wsGateway;
    THRESHOLDS = {
        rpm: { max: 2500, critical: 3000 },
        temperature: { max: 95, critical: 105 },
        speed: { max: 80, critical: 95 },
        fuelLevel: { min: 20, critical: 10 },
        pressure: { min: 40, critical: 28 },
    };
    constructor(prisma, alertsService, wsGateway) {
        this.prisma = prisma;
        this.alertsService = alertsService;
        this.wsGateway = wsGateway;
    }
    async create(dto) {
        const telemetry = await this.prisma.telemetry.create({
            data: { ...dto, faultCodes: dto.faultCodes || [] },
        });
        this.wsGateway.emitTelemetry(dto.vehicleId, telemetry);
        await this.checkThresholds(dto);
        await this.prisma.vehicle.update({
            where: { id: dto.vehicleId },
            data: { horometer: dto.horometer, mileage: dto.mileage },
        }).catch(() => { });
        return telemetry;
    }
    async findByVehicle(vehicleId, startDate, endDate, limit = 100) {
        const where = { vehicleId };
        if (startDate || endDate) {
            where.timestamp = {};
            if (startDate)
                where.timestamp.gte = new Date(startDate);
            if (endDate)
                where.timestamp.lte = new Date(endDate);
        }
        return this.prisma.telemetry.findMany({
            where,
            orderBy: { timestamp: 'desc' },
            take: Number(limit),
        });
    }
    async getLatest(vehicleId) {
        return this.prisma.telemetry.findFirst({
            where: { vehicleId },
            orderBy: { timestamp: 'desc' },
        });
    }
    async getDashboardStats() {
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const recent = await this.prisma.telemetry.findMany({
            where: { timestamp: { gte: yesterday } },
            select: { fuelConsumption: true, temperature: true, speed: true },
        });
        const count = recent.length || 1;
        return {
            avgFuelConsumption: recent.reduce((s, t) => s + t.fuelConsumption, 0) / count,
            avgTemperature: recent.reduce((s, t) => s + t.temperature, 0) / count,
            avgSpeed: recent.reduce((s, t) => s + t.speed, 0) / count,
            dataPoints: count,
        };
    }
    async checkThresholds(dto) {
        const T = this.THRESHOLDS;
        if (dto.rpm > T.rpm.critical) {
            await this.alertsService.createAlert(dto.vehicleId, 'HIGH_RPM', 'CRITICAL', `RPM crítico: ${dto.rpm} rpm`, dto.rpm, T.rpm.critical);
        }
        else if (dto.rpm > T.rpm.max) {
            await this.alertsService.createAlert(dto.vehicleId, 'HIGH_RPM', 'HIGH', `RPM elevado: ${dto.rpm} rpm`, dto.rpm, T.rpm.max);
        }
        if (dto.temperature > T.temperature.critical) {
            await this.alertsService.createAlert(dto.vehicleId, 'HIGH_TEMPERATURE', 'CRITICAL', `Temperatura crítica: ${dto.temperature}°C`, dto.temperature, T.temperature.critical);
        }
        else if (dto.temperature > T.temperature.max) {
            await this.alertsService.createAlert(dto.vehicleId, 'HIGH_TEMPERATURE', 'HIGH', `Temperatura elevada: ${dto.temperature}°C`, dto.temperature, T.temperature.max);
        }
        if (dto.fuelLevel < T.fuelLevel.critical) {
            await this.alertsService.createAlert(dto.vehicleId, 'LOW_FUEL', 'CRITICAL', `Combustible crítico: ${dto.fuelLevel}%`, dto.fuelLevel, T.fuelLevel.critical);
        }
        else if (dto.fuelLevel < T.fuelLevel.min) {
            await this.alertsService.createAlert(dto.vehicleId, 'LOW_FUEL', 'MEDIUM', `Combustible bajo: ${dto.fuelLevel}%`, dto.fuelLevel, T.fuelLevel.min);
        }
        if (dto.pressure < T.pressure.critical) {
            await this.alertsService.createAlert(dto.vehicleId, 'LOW_PRESSURE', 'CRITICAL', `Presión crítica: ${dto.pressure} PSI`, dto.pressure, T.pressure.critical);
        }
        else if (dto.pressure < T.pressure.min) {
            await this.alertsService.createAlert(dto.vehicleId, 'LOW_PRESSURE', 'HIGH', `Presión baja: ${dto.pressure} PSI`, dto.pressure, T.pressure.min);
        }
        if (dto.faultCodes && dto.faultCodes.length > 0) {
            await this.alertsService.createAlert(dto.vehicleId, 'FAULT_CODE', 'HIGH', `Código de falla: ${dto.faultCodes.join(', ')}`, undefined, undefined);
        }
    }
};
exports.TelemetryService = TelemetryService;
exports.TelemetryService = TelemetryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        alerts_service_1.AlertsService,
        websocket_gateway_1.WebsocketGateway])
], TelemetryService);
//# sourceMappingURL=telemetry.service.js.map