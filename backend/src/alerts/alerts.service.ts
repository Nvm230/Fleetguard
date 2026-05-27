import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AlertSeverity, AlertStatus } from '@prisma/client';
import { WebsocketGateway } from '../websocket/websocket.gateway';

@Injectable()
export class AlertsService {
  private recentAlerts = new Map<string, number>();
  private readonly ALERT_COOLDOWN = 60000; // 1 minute

  constructor(
    private prisma: PrismaService,
    private wsGateway: WebsocketGateway,
  ) {}

  async createAlert(
    vehicleId: string,
    type: string,
    severity: string,
    message: string,
    value?: number,
    threshold?: number,
  ) {
    const key = `${vehicleId}:${type}:${severity}`;
    const now = Date.now();
    const last = this.recentAlerts.get(key);
    if (last && now - last < this.ALERT_COOLDOWN) return null;
    this.recentAlerts.set(key, now);

    try {
      const alert = await this.prisma.alert.create({
        data: {
          vehicleId,
          type,
          severity: severity as AlertSeverity,
          message,
          value,
          threshold,
          status: AlertStatus.ACTIVE,
        },
        include: { vehicle: { select: { code: true, plate: true } } },
      });

      this.wsGateway.emitAlert(alert);
      return alert;
    } catch {
      return null;
    }
  }

  async findAll(query: any) {
    const { vehicleId, severity, status, page = 1, limit = 20 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (vehicleId) where.vehicleId = vehicleId;
    if (severity) where.severity = severity;
    if (status) where.status = status;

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

  async resolve(id: string) {
    return this.prisma.alert.update({
      where: { id },
      data: { status: AlertStatus.RESOLVED, resolvedAt: new Date() },
    });
  }

  async acknowledge(id: string) {
    return this.prisma.alert.update({ where: { id }, data: { status: AlertStatus.ACKNOWLEDGED } });
  }

  async getStats() {
    const [total, active, critical, high] = await Promise.all([
      this.prisma.alert.count(),
      this.prisma.alert.count({ where: { status: AlertStatus.ACTIVE } }),
      this.prisma.alert.count({ where: { status: AlertStatus.ACTIVE, severity: AlertSeverity.CRITICAL } }),
      this.prisma.alert.count({ where: { status: AlertStatus.ACTIVE, severity: AlertSeverity.HIGH } }),
    ]);
    return { total, active, critical, high };
  }

  async getAlertsByDay(days = 7) {
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const start = new Date(d); start.setHours(0, 0, 0, 0);
      const end = new Date(d); end.setHours(23, 59, 59, 999);
      const count = await this.prisma.alert.count({ where: { createdAt: { gte: start, lte: end } } });
      result.push({ date: start.toISOString().split('T')[0], count });
    }
    return result;
  }
}
