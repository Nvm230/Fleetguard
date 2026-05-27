import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as ExcelJS from 'exceljs';
import { Response } from 'express';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async generateAlertsExcel(res: Response) {
    const alerts = await this.prisma.alert.findMany({
      orderBy: { createdAt: 'desc' },
      include: { vehicle: { select: { code: true, plate: true, site: true } } },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Alertas de Flota');

    // Set page properties
    worksheet.views = [{ showGridLines: true }];

    // Add Title Row
    const titleRow = worksheet.addRow(['🚛 REPORTES DE ALERTAS — FLEETGUARD PRO']);
    titleRow.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    titleRow.alignment = { vertical: 'middle', horizontal: 'center' };
    
    // Style title background
    worksheet.mergeCells('A1:G1');
    const titleCell = worksheet.getCell('A1');
    titleCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0f172a' }, // Dark slate
    };
    worksheet.getRow(1).height = 40;

    // Add Headers
    const headers = ['ID Alerta', 'Vehículo (Código)', 'Placa', 'Mina / Sitio', 'Gravedad', 'Mensaje', 'Fecha de Registro'];
    const headerRow = worksheet.addRow(headers);
    headerRow.height = 25;
    headerRow.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'left' };

    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1e293b' }, // Medium slate
      };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FF475569' } },
        left: { style: 'thin', color: { argb: 'FF475569' } },
        bottom: { style: 'medium', color: { argb: 'FF475569' } },
        right: { style: 'thin', color: { argb: 'FF475569' } },
      };
    });

    // Populate data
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

      // Color coding for severity
      const severityCell = row.getCell(5);
      if (alert.severity === 'CRITICAL') {
        severityCell.font = { color: { argb: 'FFef4444' }, bold: true };
      } else if (alert.severity === 'HIGH') {
        severityCell.font = { color: { argb: 'FFf97316' }, bold: true };
      } else if (alert.severity === 'MEDIUM') {
        severityCell.font = { color: { argb: 'FFeab308' }, bold: true };
      } else {
        severityCell.font = { color: { argb: 'FF3b82f6' } };
      }
    });

    // Auto-fit columns
    worksheet.columns.forEach((column) => {
      let maxLen = 10;
      column.eachCell!({ includeEmpty: false }, (cell, rowNum) => {
        if (rowNum > 1) { // Skip merged title row length calculation
          const value = cell.value ? String(cell.value) : '';
          if (value.length > maxLen) maxLen = value.length;
        }
      });
      column.width = maxLen + 3;
    });

    // Write file to response stream
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=' + `AlertsReport_${Date.now()}.xlsx`);
    
    await workbook.xlsx.write(res);
    res.end();
  }

  async generateMaintenanceExcel(res: Response) {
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

    // Title Row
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

    // Headers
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
        fgColor: { argb: 'FF0284c7' }, // Cyan slate/blue
      };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FF38bdf8' } },
        left: { style: 'thin', color: { argb: 'FF38bdf8' } },
        bottom: { style: 'medium', color: { argb: 'FF38bdf8' } },
        right: { style: 'thin', color: { argb: 'FF38bdf8' } },
      };
    });

    // Populate data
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

      // Color coding for status
      const statusCell = row.getCell(6);
      if (m.status === 'COMPLETED') {
        statusCell.font = { color: { argb: 'FF10b981' }, bold: true };
      } else if (m.status === 'IN_PROGRESS') {
        statusCell.font = { color: { argb: 'FFf97316' }, bold: true };
      } else if (m.status === 'SCHEDULED') {
        statusCell.font = { color: { argb: 'FF3b82f6' } };
      } else {
        statusCell.font = { color: { argb: 'FF6b7280' }, italic: true };
      }
    });

    // Auto-fit columns
    worksheet.columns.forEach((column) => {
      let maxLen = 10;
      column.eachCell!({ includeEmpty: false }, (cell, rowNum) => {
        if (rowNum > 1) {
          const value = cell.value ? String(cell.value) : '';
          if (value.length > maxLen) maxLen = value.length;
        }
      });
      column.width = maxLen + 3;
    });

    // Write file to response stream
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=' + `MaintenanceReport_${Date.now()}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  }
}
