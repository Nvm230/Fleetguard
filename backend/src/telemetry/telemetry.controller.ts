import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TelemetryService } from './telemetry.service';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('telemetry')
@Controller('telemetry')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post()
  @ApiOperation({ summary: 'Ingest new telemetry data (simulated sensor or hardware)' })
  create(@Body() createTelemetryDto: CreateTelemetryDto) {
    return this.telemetryService.create(createTelemetryDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @Get('stats/dashboard')
  @ApiOperation({ summary: 'Get averages and data points for dashboard metrics' })
  getDashboardStats() {
    return this.telemetryService.getDashboardStats();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @Get('vehicle/:vehicleId')
  @ApiOperation({ summary: 'Get telemetry history for a vehicle' })
  @ApiQuery({ name: 'startDate', required: false, description: 'ISO 8601 start date' })
  @ApiQuery({ name: 'endDate', required: false, description: 'ISO 8601 end date' })
  @ApiQuery({ name: 'limit', required: false, description: 'Max number of results to return', type: Number })
  findByVehicle(
    @Param('vehicleId') vehicleId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: number,
  ) {
    return this.telemetryService.findByVehicle(vehicleId, startDate, endDate, limit);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @Get('vehicle/:vehicleId/latest')
  @ApiOperation({ summary: 'Get the latest telemetry reading for a vehicle' })
  getLatest(@Param('vehicleId') vehicleId: string) {
    return this.telemetryService.getLatest(vehicleId);
  }
}
