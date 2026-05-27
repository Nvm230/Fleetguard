"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ExcelJS = __importStar(require("exceljs"));
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateAlertsExcel(res) {
        const alerts = await this.prisma.alert.findMany({
            orderBy: { createdAt: 'desc' },
            include: { vehicle: { select: { code: true, plate: true, site: true } } },
        });
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Alertas de Flota');
        worksheet.views = [{ showGridLines: true }];
        const titleRow = worksheet.addRow(['🚛 REPORTES DE ALERTAS — FLEETGUARD PRO']);
        titleRow.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
        titleRow.alignment = { vertical: 'middle', horizontal: 'center' };
        worksheet.mergeCells('A1:G1');
        const titleCell = worksheet.getCell('A1');
        titleCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF0f172a' },
        };
        worksheet.getRow(1).height = 40;
        const headers = ['ID Alerta', 'Vehículo (Código)', 'Placa', 'Mina / Sitio', 'Gravedad', 'Mensaje', 'Fecha de Registro'];
        const headerRow = worksheet.addRow(headers);
        headerRow.height = 25;
        headerRow.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
        headerRow.eachCell((cell) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF1e293b' },
            };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FF475569' } },
                left: { style: 'thin', color: { argb: 'FF475569' } },
                bottom: { style: 'medium', color: { argb: 'FF475569' } },
                right: { style: 'thin', color: { argb: 'FF475569' } },
            };
        });
        alerts.forEach((alert) => {
            const row = worksheet.addRow([
                alert.id.substring(0, 8),
                alert.vehicle?.code || 'N/A',
                alert.vehicle?.plate || 'N/A',
                alert.vehicle?.site || 'N/A',
                alert.severity,
                alert.message,
                alert.createdAt.toISOString().replace('T', ' ').substring(0, 19),
            ]);
            row.height = 20;
            const severityCell = row.getCell(5);
            if (alert.severity === 'CRITICAL') {
                severityCell.font = { color: { argb: 'FFef4444' }, bold: true };
            }
            else if (alert.severity === 'HIGH') {
                severityCell.font = { color: { argb: 'FFf97316' }, bold: true };
            }
            else if (alert.severity === 'MEDIUM') {
                severityCell.font = { color: { argb: 'FFeab308' }, bold: true };
            }
            else {
                severityCell.font = { color: { argb: 'FF3b82f6' } };
            }
        });
        worksheet.columns.forEach((column) => {
            let maxLen = 10;
            column.eachCell({ includeEmpty: false }, (cell, rowNum) => {
                if (rowNum > 1) {
                    const value = cell.value ? String(cell.value) : '';
                    if (value.length > maxLen)
                        maxLen = value.length;
                }
            });
            column.width = maxLen + 3;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + `AlertsReport_${Date.now()}.xlsx`);
        await workbook.xlsx.write(res);
        res.end();
    }
    async generateMaintenanceExcel(res) {
        const maintenances = await this.prisma.maintenance.findMany({
            orderBy: { scheduledDate: 'desc' },
            include: {
                vehicle: { select: { code: true, plate: true, site: true } },
                user: { select: { name: true } },
            },
        });
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Mantenimientos de Flota');
        worksheet.views = [{ showGridLines: true }];
        const titleRow = worksheet.addRow(['🛠 REPORTE DE MANTENIMIENTO DE FLOTA']);
        titleRow.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
        titleRow.alignment = { vertical: 'middle', horizontal: 'center' };
        worksheet.mergeCells('A1:I1');
        worksheet.getCell('A1').fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF0f172a' },
        };
        worksheet.getRow(1).height = 40;
        const headers = [
            'ID Mantenimiento',
            'Camión',
            'Placa',
            'Sitio',
            'Tipo',
            'Estado',
            'Sistema Afectado',
            'Fecha Programada',
            'Responsable',
        ];
        const headerRow = worksheet.addRow(headers);
        headerRow.height = 25;
        headerRow.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
        headerRow.eachCell((cell) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF0284c7' },
            };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FF38bdf8' } },
                left: { style: 'thin', color: { argb: 'FF38bdf8' } },
                bottom: { style: 'medium', color: { argb: 'FF38bdf8' } },
                right: { style: 'thin', color: { argb: 'FF38bdf8' } },
            };
        });
        maintenances.forEach((m) => {
            const row = worksheet.addRow([
                m.id.substring(0, 8),
                m.vehicle?.code || 'N/A',
                m.vehicle?.plate || 'N/A',
                m.vehicle?.site || 'N/A',
                m.type,
                m.status,
                m.system,
                m.scheduledDate.toISOString().replace('T', ' ').substring(0, 10),
                m.user?.name || 'N/A',
            ]);
            row.height = 20;
            const statusCell = row.getCell(6);
            if (m.status === 'COMPLETED') {
                statusCell.font = { color: { argb: 'FF10b981' }, bold: true };
            }
            else if (m.status === 'IN_PROGRESS') {
                statusCell.font = { color: { argb: 'FFf97316' }, bold: true };
            }
            else if (m.status === 'SCHEDULED') {
                statusCell.font = { color: { argb: 'FF3b82f6' } };
            }
            else {
                statusCell.font = { color: { argb: 'FF6b7280' }, italic: true };
            }
        });
        worksheet.columns.forEach((column) => {
            let maxLen = 10;
            column.eachCell({ includeEmpty: false }, (cell, rowNum) => {
                if (rowNum > 1) {
                    const value = cell.value ? String(cell.value) : '';
                    if (value.length > maxLen)
                        maxLen = value.length;
                }
            });
            column.width = maxLen + 3;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + `MaintenanceReport_${Date.now()}.xlsx`);
        await workbook.xlsx.write(res);
        res.end();
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map