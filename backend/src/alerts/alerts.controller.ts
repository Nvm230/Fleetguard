import { Controller, Get, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('alerts')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('alerts')
export class AlertsController {
  constructor(private alertsService: AlertsService) {}
  @Get() @ApiOperation({ summary: 'List alerts' }) findAll(@Query() q: any) { return this.alertsService.findAll(q); }
  @Get('stats') @ApiOperation({ summary: 'Alert stats' }) getStats() { return this.alertsService.getStats(); }
  @Get('by-day') @ApiOperation({ summary: 'Alerts by day' }) getByDay(@Query('days') days?: string) { return this.alertsService.getAlertsByDay(days ? parseInt(days) : 7); }
  @Patch(':id/resolve') @ApiOperation({ summary: 'Resolve alert' }) resolve(@Param('id') id: string) { return this.alertsService.resolve(id); }
  @Patch(':id/acknowledge') @ApiOperation({ summary: 'Acknowledge alert' }) acknowledge(@Param('id') id: string) { return this.alertsService.acknowledge(id); }
}
