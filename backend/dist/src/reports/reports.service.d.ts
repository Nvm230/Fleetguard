import { PrismaService } from '../prisma/prisma.service';
import { Response } from 'express';
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    generateAlertsExcel(res: Response): Promise<void>;
    generateMaintenanceExcel(res: Response): Promise<void>;
}
