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
exports.AlertsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const websocket_gateway_1 = require("../websocket/websocket.gateway");
let AlertsService = class AlertsService {
    prisma;
    wsGateway;
    recentAlerts = new Map();
    ALERT_COOLDOWN = 60000;
    constructor(prisma, wsGateway) {
        this.prisma = prisma;
        this.wsGateway = wsGateway;
    }
    async createAlert(vehicleId, type, severity, message, value, threshold) {
        const key = `${vehicleId}:${type}:${severity}`;
        const now = Date.now();
        const last = this.recentAlerts.get(key);
        if (last && now - last < this.ALERT_COOLDOWN)
            return null;
        this.recentAlerts.set(key, now);
        try {
            const alert = await this.prisma.alert.create({
                data: {
                    vehicleId,
                    type,
                    severity: severity,
                    message,
                    value,
                    threshold,
                    status: client_1.AlertStatus.ACTIVE,
                },
                include: { vehicle: { select: { code: true, plate: true } } },
            });
            this.wsGateway.emitAlert(alert);
            return alert;
        }
        catch {
            return null;
        }
    }
    async findAll(query) {
        const { vehicleId, severity, status, page = 1, limit = 20 } = query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {};
        if (vehicleId)
            where.vehicleId = vehicleId;
        if (severity)
            where.severity = severity;
        if (status)
            where.status = status;
        const [data, total] = await Promise.all([
            this.prisma.alert.findMany({
                where,
                skip,
                take: Number(limit),
                orderBy: { createdAt: 'desc' },
                include: { vehicle: { select: { code: true, plate: true, site: true } } },
            }),
            this.prisma.alert.count({ where }),
        ]);
        return { data, total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) };
    }
    async resolve(id) {
        return this.prisma.alert.update({
            where: { id },
            data: { status: client_1.AlertStatus.RESOLVED, resolvedAt: new Date() },
        });
    }
    async acknowledge(id) {
        return this.prisma.alert.update({ where: { id }, data: { status: client_1.AlertStatus.ACKNOWLEDGED } });
    }
    async getStats() {
        const [total, active, critical, high] = await Promise.all([
            this.prisma.alert.count(),
            this.prisma.alert.count({ where: { status: client_1.AlertStatus.ACTIVE } }),
            this.prisma.alert.count({ where: { status: client_1.AlertStatus.ACTIVE, severity: client_1.AlertSeverity.CRITICAL } }),
            this.prisma.alert.count({ where: { status: client_1.AlertStatus.ACTIVE, severity: client_1.AlertSeverity.HIGH } }),
        ]);
        return { total, active, critical, high };
    }
    async getAlertsByDay(days = 7) {
        const result = [];
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const start = new Date(d);
            start.setHours(0, 0, 0, 0);
            const end = new Date(d);
            end.setHours(23, 59, 59, 999);
            const count = await this.prisma.alert.count({ where: { createdAt: { gte: start, lte: end } } });
            result.push({ date: start.toISOString().split('T')[0], count });
        }
        return result;
    }
};
exports.AlertsService = AlertsService;
exports.AlertsService = AlertsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        websocket_gateway_1.WebsocketGateway])
], AlertsService);
//# sourceMappingURL=alerts.service.js.map