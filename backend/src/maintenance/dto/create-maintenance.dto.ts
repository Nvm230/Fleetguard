import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsNumber, IsDateString } from 'class-validator';
import { MaintenanceType, MaintenanceStatus, AlertSeverity } from '@prisma/client';

export class CreateMaintenanceDto {
  @ApiProperty({ description: 'ID of the vehicle' })
  @IsString()
  vehicleId: string;

  @ApiProperty({ description: 'ID of the assigned technician/user' })
  @IsString()
  userId: string;

  @ApiProperty({ enum: MaintenanceType, description: 'Type of maintenance' })
  @IsEnum(MaintenanceType)
  type: MaintenanceType;

  @ApiPropertyOptional({ enum: MaintenanceStatus, default: MaintenanceStatus.SCHEDULED, description: 'Status of maintenance' })
  @IsOptional()
  @IsEnum(MaintenanceStatus)
  status?: MaintenanceStatus;

  @ApiProperty({ description: 'System affected (e.g. Engine, Hydraulic, Tires)' })
  @IsString()
  system: string;

  @ApiProperty({ description: 'Detailed description of the task' })
  @IsString()
  description: string;

  @ApiProperty({ enum: AlertSeverity, description: 'Severity category' })
  @IsEnum(AlertSeverity)
  severity: AlertSeverity;

  @ApiProperty({ description: 'Scheduled date (ISO 8601)' })
  @IsDateString()
  scheduledDate: string;

  @ApiPropertyOptional({ description: 'Completed date (ISO 8601)' })
  @IsOptional()
  @IsDateString()
  completedDate?: string;

  @ApiPropertyOptional({ description: 'Technician observations' })
  @IsOptional()
  @IsString()
  observations?: string;

  @ApiPropertyOptional({ description: 'Maintenance cost in USD' })
  @IsOptional()
  @IsNumber()
  cost?: number;
}
