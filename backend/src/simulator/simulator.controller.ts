import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SimulatorService } from './simulator.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('simulator')
@Controller('simulator')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('access-token')
export class SimulatorController {
  constructor(private readonly simulatorService: SimulatorService) {}

  @Get('status')
  @ApiOperation({ summary: 'Check telemetry simulator running status' })
  getStatus() {
    return { running: this.simulatorService.getStatus() };
  }

  @Post('start')
  @Roles(Role.ADMIN, Role.SUPERVISOR)
  @ApiOperation({ summary: 'Start the telemetry simulator (Admin/Supervisor only)' })
  start() {
    const running = this.simulatorService.toggle(true);
    return { message: 'Simulator started successfully', running };
  }

  @Post('stop')
  @Roles(Role.ADMIN, Role.SUPERVISOR)
  @ApiOperation({ summary: 'Stop the telemetry simulator (Admin/Supervisor only)' })
  stop() {
    const running = this.simulatorService.toggle(false);
    return { message: 'Simulator stopped successfully', running };
  }
}
