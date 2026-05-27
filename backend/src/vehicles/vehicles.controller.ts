import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { QueryVehicleDto } from './dto/query-vehicle.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('vehicles')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('vehicles')
export class VehiclesController {
  constructor(private vehiclesService: VehiclesService) {}
  @Post() @ApiOperation({ summary: 'Create vehicle' }) create(@Body() dto: CreateVehicleDto) { return this.vehiclesService.create(dto); }
  @Get() @ApiOperation({ summary: 'List vehicles' }) findAll(@Query() q: QueryVehicleDto) { return this.vehiclesService.findAll(q); }
  @Get('stats') @ApiOperation({ summary: 'Fleet statistics' }) getStats() { return this.vehiclesService.getStats(); }
  @Get(':id') @ApiOperation({ summary: 'Get vehicle' }) findOne(@Param('id') id: string) { return this.vehiclesService.findOne(id); }
  @Patch(':id') @ApiOperation({ summary: 'Update vehicle' }) update(@Param('id') id: string, @Body() dto: UpdateVehicleDto) { return this.vehiclesService.update(id, dto); }
  @Delete(':id') @ApiOperation({ summary: 'Delete vehicle' }) remove(@Param('id') id: string) { return this.vehiclesService.remove(id); }
}
