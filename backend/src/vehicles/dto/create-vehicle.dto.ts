import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsInt, IsEnum, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { VehicleStatus } from '@prisma/client';

export class CreateVehicleDto {
  @ApiProperty() @IsString() code: string;
  @ApiProperty() @IsString() plate: string;
  @ApiProperty() @IsString() site: string;
  @ApiProperty() @IsString() model: string;
  @ApiProperty() @IsString() brand: string;
  @ApiProperty() @Type(() => Number) @IsInt() @Min(2000) @Max(2035) year: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() horometer?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() mileage?: number;
  @ApiPropertyOptional({ enum: VehicleStatus }) @IsOptional() @IsEnum(VehicleStatus) status?: VehicleStatus;
  @ApiPropertyOptional() @IsOptional() @IsString() observations?: string;
}
