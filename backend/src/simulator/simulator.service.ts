import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { TelemetryService } from '../telemetry/telemetry.service';
import { VehicleStatus } from '@prisma/client';

@Injectable()
export class SimulatorService {
  private readonly logger = new Logger(SimulatorService.name);
  private isRunning = true;
  private vehicleStates = new Map<string, {
    mileage: number;
    horometer: number;
    fuelLevel: number;
  }>();

  constructor(
    private prisma: PrismaService,
    private telemetryService: TelemetryService,
  ) {}

  toggle(status: boolean): boolean {
    this.isRunning = status;
    this.logger.log(`Simulator is now ${this.isRunning ? 'RUNNING' : 'STOPPED'}`);
    return this.isRunning;
  }

  getStatus(): boolean {
    return this.isRunning;
  }

  @Interval(5000)
  async handleInterval() {
    if (!this.isRunning) return;

    try {
      // Find all vehicles that are not soft-deleted and not inactive
      const vehicles = await this.prisma.vehicle.findMany({
        where: {
          isDeleted: false,
          status: { not: VehicleStatus.INACTIVE },
        },
      });

      if (vehicles.length === 0) return;

      for (const vehicle of vehicles) {
        // Initialize state if not present
        if (!this.vehicleStates.has(vehicle.id)) {
          this.vehicleStates.set(vehicle.id, {
            mileage: vehicle.mileage || 15000,
            horometer: vehicle.horometer || 500,
            fuelLevel: 80 - Math.random() * 30, // Start between 50% and 80%
          });
        }

        const state = this.vehicleStates.get(vehicle.id)!;

        // Simulate sensor changes
        // Active vehicles move and consume fuel, maintenance vehicles stay still
        const isOffline = vehicle.status === VehicleStatus.OFFLINE;
        const isMaintenance = vehicle.status === VehicleStatus.MAINTENANCE;
        const isAlert = vehicle.status === VehicleStatus.ALERT;

        let rpm = 0;
        let speed = 0;
        let temperature = 70 + Math.random() * 10; // normal operating engine temperature is ~70-90C
        let pressure = 34 + Math.random() * 4; // standard tire pressure ~34-38 PSI
        let fuelConsumption = 0;
        const faultCodes: string[] = [];

        if (!isMaintenance && !isOffline) {
          // Normal active vehicle simulation
          rpm = 1200 + Math.random() * 800; // 1200 - 2000 RPM
          speed = 20 + Math.random() * 45; // 20 - 65 km/h
          temperature = 80 + Math.random() * 15; // 80 - 95 C
          fuelConsumption = 12 + Math.random() * 8; // 12 - 20 L/h
          
          // Fuel drop
          state.fuelLevel -= (fuelConsumption / 720); // fuel drops slowly over time
          if (state.fuelLevel < 5) {
            state.fuelLevel = 95; // automatic refuel simulation
          }

          // Horometer & Mileage increment
          state.horometer += 5 / 3600; // 5 seconds in hours
          state.mileage += (speed * 5) / 3600; // speed * time (5s in hours)
        } else if (isMaintenance) {
          rpm = 600 + Math.random() * 200; // Idle RPM in shop
          speed = 0;
          temperature = 60 + Math.random() * 10; // Cooler engine
          fuelConsumption = 2 + Math.random() * 2;
          state.fuelLevel -= (fuelConsumption / 720);
          state.horometer += 5 / 3600;
        }

        // Specific Alert Vehicle simulations (e.g. CAM-004 seeded with ALERT)
        if (isAlert || (Math.random() < 0.05 && vehicle.code === 'CAM-004')) {
          // Let's trigger a high temperature alert occasionally
          temperature = 106 + Math.random() * 5; // > 105 is Critical alert
          rpm = 2800 + Math.random() * 300; // > 2500 is Alert
          faultCodes.push('ERR-TEMP-102');
        }

        // Random fault code injection (1% chance per reading for active vehicles)
        if (!isMaintenance && !isOffline && Math.random() < 0.01) {
          const codes = ['ERR-ENG-401', 'ERR-SYS-902', 'ERR-HYD-503'];
          faultCodes.push(codes[Math.floor(Math.random() * codes.length)]);
        }

        // Construct telemetry packet
        const telemetryDto = {
          vehicleId: vehicle.id,
          rpm: Math.round(rpm * 10) / 10,
          temperature: Math.round(temperature * 10) / 10,
          speed: Math.round(speed * 10) / 10,
          fuelLevel: Math.round(state.fuelLevel * 10) / 10,
          fuelConsumption: Math.round(fuelConsumption * 10) / 10,
          pressure: Math.round(pressure * 10) / 10,
          mileage: Math.round(state.mileage * 10) / 10,
          horometer: Math.round(state.horometer * 100) / 100,
          faultCodes,
          latitude: -15.4 + Math.random() * 0.1, // Sample latitude for a mining site
          longitude: -74.8 + Math.random() * 0.1, // Sample longitude
          timestamp: new Date().toISOString(),
        };

        // Ingest telemetry
        await this.telemetryService.create(telemetryDto);
      }
    } catch (error) {
      this.logger.error('Error during telemetry simulation:', error);
    }
  }
}
