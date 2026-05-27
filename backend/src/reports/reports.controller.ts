import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import * as express from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('alerts/excel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPERVISOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Export alerts to Excel (Admin/Supervisor only)' })
  async exportAlerts(@Res() res: express.Response) {
    return this.reportsService.generateAlertsExcel(res);
  }

  @Get('maintenance/excel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPERVISOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Export maintenance records to Excel (Admin/Supervisor only)' })
  async exportMaintenance(@Res() res: express.Response) {
    return this.reportsService.generateMaintenanceExcel(res);
  }
}
