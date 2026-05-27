import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto';
import { MaintenanceStatus, VehicleStatus } from '@prisma/client';

@Injectable()
export class MaintenanceService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateMaintenanceDto) {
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

    // If starting in progress, set vehicle status
    if (dto.status === MaintenanceStatus.IN_PROGRESS) {
      await this.prisma.vehicle.update({
        where: { id: dto.vehicleId },
        data: { status: VehicleStatus.MAINTENANCE },
      }).catch(() => {});
    }

    return maintenance;
  }

  async findAll(query: any) {
    const { vehicleId, status, type, page = 1, limit = 10 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (vehicleId) where.vehicleId = vehicleId;
    if (status) where.status = status;
    if (type) where.type = type;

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

  async findOne(id: string) {
    const maintenance = await this.prisma.maintenance.findUnique({
      where: { id },
      include: {
        vehicle: { select: { code: true, plate: true, site: true } },
        user: { select: { name: true, email: true } },
      },
    });
    if (!maintenance) throw new NotFoundException('Maintenance record not found');
    return maintenance;
  }

  async update(id: string, dto: UpdateMaintenanceDto) {
    await this.findOne(id);

    const updateData: any = { ...dto };
    if (dto.scheduledDate) updateData.scheduledDate = new Date(dto.scheduledDate);
    if (dto.completedDate) updateData.completedDate = new Date(dto.completedDate);

    const maintenance = await this.prisma.maintenance.update({
      where: { id },
      data: updateData,
      include: {
        vehicle: { select: { code: true, plate: true } },
        user: { select: { name: true } },
      },
    });

    // Update vehicle status accordingly
    if (dto.status === MaintenanceStatus.IN_PROGRESS) {
      await this.prisma.vehicle.update({
        where: { id: maintenance.vehicleId },
        data: { status: VehicleStatus.MAINTENANCE },
      }).catch(() => {});
    } else if (dto.status === MaintenanceStatus.COMPLETED) {
      await this.prisma.vehicle.update({
        where: { id: maintenance.vehicleId },
        data: { status: VehicleStatus.ACTIVE },
      }).catch(() => {});
    }

    return maintenance;
  }

  async complete(id: string, body: { observations?: string }) {
    const maintenance = await this.findOne(id);
    
    const updated = await this.prisma.maintenance.update({
      where: { id },
      data: {
        status: MaintenanceStatus.COMPLETED,
        completedDate: new Date(),
        observations: body.observations || maintenance.observations,
      },
    });

    // Release vehicle
    await this.prisma.vehicle.update({
      where: { id: maintenance.vehicleId },
      data: { status: VehicleStatus.ACTIVE },
    }).catch(() => {});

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
      if (c.status === MaintenanceStatus.SCHEDULED) stats.scheduled = count;
      if (c.status === MaintenanceStatus.IN_PROGRESS) stats.inProgress = count;
      if (c.status === MaintenanceStatus.COMPLETED) stats.completed = count;
      if (c.status === MaintenanceStatus.CANCELLED) stats.cancelled = count;
    });

    return stats;
  }
}
