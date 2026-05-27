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
exports.VehiclesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let VehiclesService = class VehiclesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const existing = await this.prisma.vehicle.findFirst({
            where: { OR: [{ code: dto.code }, { plate: dto.plate }], isDeleted: false },
        });
        if (existing)
            throw new common_1.ConflictException('Vehicle code or plate already exists');
        return this.prisma.vehicle.create({ data: dto });
    }
    async findAll(query) {
        const { search, status, site, page = 1, limit = 10 } = query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = { isDeleted: false };
        if (status)
            where.status = status;
        if (site)
            where.site = { contains: site, mode: 'insensitive' };
        if (search) {
            where.OR = [
                { code: { contains: search, mode: 'insensitive' } },
                { plate: { contains: search, mode: 'insensitive' } },
                { model: { contains: search, mode: 'insensitive' } },
                { brand: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [data, total] = await Promise.all([
            this.prisma.vehicle.findMany({ where, skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
            this.prisma.vehicle.count({ where }),
        ]);
        return { data, total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) };
    }
    async findOne(id) {
        const vehicle = await this.prisma.vehicle.findFirst({ where: { id, isDeleted: false } });
        if (!vehicle)
            throw new common_1.NotFoundException('Vehicle not found');
        return vehicle;
    }
    async update(id, dto) {
        await this.findOne(id);
        return this.prisma.vehicle.update({ where: { id }, data: dto });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.vehicle.update({ where: { id }, data: { isDeleted: true } });
    }
    async getStats() {
        const [total, active, maintenance, alert, offline] = await Promise.all([
            this.prisma.vehicle.count({ where: { isDeleted: false } }),
            this.prisma.vehicle.count({ where: { isDeleted: false, status: 'ACTIVE' } }),
            this.prisma.vehicle.count({ where: { isDeleted: false, status: 'MAINTENANCE' } }),
            this.prisma.vehicle.count({ where: { isDeleted: false, status: 'ALERT' } }),
            this.prisma.vehicle.count({ where: { isDeleted: false, status: 'OFFLINE' } }),
        ]);
        return { total, active, maintenance, alert, offline };
    }
};
exports.VehiclesService = VehiclesService;
exports.VehiclesService = VehiclesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VehiclesService);
//# sourceMappingURL=vehicles.service.js.map