import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { MaintenanceService } from './maintenance.service';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('maintenance')
@Controller('maintenance')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('access-token')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPERVISOR, Role.TECHNICIAN)
  @ApiOperation({ summary: 'Schedule a new vehicle maintenance' })
  create(@Body() createDto: CreateMaintenanceDto) {
    return this.maintenanceService.create(createDto);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get summary statistics of maintenance records' })
  getStats() {
    return this.maintenanceService.getStats();
  }

  @Get()
  @ApiOperation({ summary: 'Query maintenance records with filters & pagination' })
  @ApiQuery({ name: 'vehicleId', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @Query('vehicleId') vehicleId?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.maintenanceService.findAll({ vehicleId, status, type, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific maintenance record details' })
  findOne(@Param('id') id: string) {
    return this.maintenanceService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPERVISOR, Role.TECHNICIAN)
  @ApiOperation({ summary: 'Update a maintenance record' })
  update(@Param('id') id: string, @Body() updateDto: UpdateMaintenanceDto) {
    return this.maintenanceService.update(id, updateDto);
  }

  @Patch(':id/complete')
  @Roles(Role.ADMIN, Role.SUPERVISOR, Role.TECHNICIAN)
  @ApiOperation({ summary: 'Mark maintenance as completed and release vehicle' })
  complete(@Param('id') id: string, @Body() body: { observations?: string }) {
    return this.maintenanceService.complete(id, body);
  }
}
