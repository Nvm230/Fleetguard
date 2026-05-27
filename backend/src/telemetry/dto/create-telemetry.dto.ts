import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsArray, IsLatitude, IsLongitude, IsDateString } from 'class-validator';

export class CreateTelemetryDto {
  @ApiProperty({ description: 'ID of the vehicle' })
  @IsString()
  vehicleId: string;

  @ApiProperty({ description: 'Engine RPM' })
  @IsNumber()
  rpm: number;

  @ApiProperty({ description: 'Engine cooling temperature in Celsius' })
  @IsNumber()
  temperature: number;

  @ApiProperty({ description: 'Vehicle speed in km/h' })
  @IsNumber()
  speed: number;

  @ApiProperty({ description: 'Fuel level percentage (0 to 100)' })
  @IsNumber()
  fuelLevel: number;

  @ApiProperty({ description: 'Fuel consumption rate in liters per hour' })
  @IsNumber()
  fuelConsumption: number;

  @ApiProperty({ description: 'Tire/System pressure in PSI' })
  @IsNumber()
  pressure: number;

  @ApiProperty({ description: 'Current odometer mileage in km' })
  @IsNumber()
  mileage: number;

  @ApiProperty({ description: 'Engine horometer (operating hours)' })
  @IsNumber()
  horometer: number;

  @ApiPropertyOptional({ description: 'Active fault codes' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  faultCodes?: string[];

  @ApiPropertyOptional({ description: 'GPS Latitude' })
  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ description: 'GPS Longitude' })
  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({ description: 'Timestamp of reading' })
  @IsOptional()
  @IsDateString()
  timestamp?: string;
}
