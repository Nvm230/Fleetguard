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
exports.MaintenanceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let MaintenanceService = class MaintenanceService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const maintenance = await this.prisma.maintenance.create({
            data: {
                ...dto,
                scheduledDate: new Date(dto.scheduledDate),
                completedDate: dto.completedDate ? new Date(dto.completedDate) : undefined,
            },
            include: {
                vehicle: { select: { code: true, plate: true } },
                user: { select: { name: true, email: true } },
            },
        });
        if (dto.status === client_1.MaintenanceStatus.IN_PROGRESS) {
            await this.prisma.vehicle.update({
                where: { id: dto.vehicleId },
                data: { status: client_1.VehicleStatus.MAINTENANCE },
            }).catch(() => { });
        }
        return maintenance;
    }
    async findAll(query) {
        const { vehicleId, status, type, page = 1, limit = 10 } = query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {};
        if (vehicleId)
            where.vehicleId = vehicleId;
        if (status)
            where.status = status;
        if (type)
            where.type = type;
        const [data, total] = await Promise.all([
            this.prisma.maintenance.findMany({
                where,
                skip,
                take: Number(limit),
                orderBy: { scheduledDate: 'desc' },
                include: {
                    vehicle: { select: { code: true, plate: true, site: true } },
                    user: { select: { name: true } },
                },
            }),
            this.prisma.maintenance.count({ where }),
        ]);
        return {
            data,
            total,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / Number(limit)),
        };
    }
    async findOne(id) {
        const maintenance = await this.prisma.maintenance.findUnique({
            where: { id },
            include: {
                vehicle: { select: { code: true, plate: true, site: true } },
                user: { select: { name: true, email: true } },
            },
        });
        if (!maintenance)
            throw new common_1.NotFoundException('Maintenance record not found');
        return maintenance;
    }
    async update(id, dto) {
        await this.findOne(id);
        const updateData = { ...dto };
        if (dto.scheduledDate)
            updateData.scheduledDate = new Date(dto.scheduledDate);
        if (dto.completedDate)
            updateData.completedDate = new Date(dto.completedDate);
        const maintenance = await this.prisma.maintenance.update({
            where: { id },
            data: updateData,
            include: {
                vehicle: { select: { code: true, plate: true } },
                user: { select: { name: true } },
            },
        });
        if (dto.status === client_1.MaintenanceStatus.IN_PROGRESS) {
            await this.prisma.vehicle.update({
                where: { id: maintenance.vehicleId },
                data: { status: client_1.VehicleStatus.MAINTENANCE },
            }).catch(() => { });
        }
        else if (dto.status === client_1.MaintenanceStatus.COMPLETED) {
            await this.prisma.vehicle.update({
                where: { id: maintenance.vehicleId },
                data: { status: client_1.VehicleStatus.ACTIVE },
            }).catch(() => { });
        }
        return maintenance;
    }
    async complete(id, body) {
        const maintenance = await this.findOne(id);
        const updated = await this.prisma.maintenance.update({
            where: { id },
            data: {
                status: client_1.MaintenanceStatus.COMPLETED,
                completedDate: new Date(),
                observations: body.observations || maintenance.observations,
            },
        });
        await this.prisma.vehicle.update({
            where: { id: maintenance.vehicleId },
            data: { status: client_1.VehicleStatus.ACTIVE },
        }).catch(() => { });
        return updated;
    }
    async getStats() {
        const counts = await this.prisma.maintenance.groupBy({
            by: ['status'],
            _count: { _all: true },
        });
        const stats = {
            scheduled: 0,
            inProgress: 0,
            completed: 0,
            cancelled: 0,
            total: 0,
        };
        counts.forEach((c) => {
            const count = c._count._all;
            stats.total += count;
            if (c.status === client_1.MaintenanceStatus.SCHEDULED)
                stats.scheduled = count;
            if (c.status === client_1.MaintenanceStatus.IN_PROGRESS)
                stats.inProgress = count;
            if (c.status === client_1.MaintenanceStatus.COMPLETED)
                stats.completed = count;
            if (c.status === client_1.MaintenanceStatus.CANCELLED)
                stats.cancelled = count;
        });
        return stats;
    }
};
exports.MaintenanceService = MaintenanceService;
exports.MaintenanceService = MaintenanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MaintenanceService);
//# sourceMappingURL=maintenance.service.js.map