import { ReportsService } from './reports.service';
import * as express from 'express';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    exportAlerts(res: express.Response): Promise<void>;
    exportMaintenance(res: express.Response): Promise<void>;
}
