"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateTelemetryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateTelemetryDto {
    vehicleId;
    rpm;
    temperature;
    speed;
    fuelLevel;
    fuelConsumption;
    pressure;
    mileage;
    horometer;
    faultCodes;
    latitude;
    longitude;
    timestamp;
}
exports.CreateTelemetryDto = CreateTelemetryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID of the vehicle' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTelemetryDto.prototype, "vehicleId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Engine RPM' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "rpm", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Engine cooling temperature in Celsius' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "temperature", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Vehicle speed in km/h' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "speed", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Fuel level percentage (0 to 100)' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "fuelLevel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Fuel consumption rate in liters per hour' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "fuelConsumption", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Tire/System pressure in PSI' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "pressure", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Current odometer mileage in km' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "mileage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Engine horometer (operating hours)' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "horometer", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Active fault codes' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateTelemetryDto.prototype, "faultCodes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'GPS Latitude' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsLatitude)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'GPS Longitude' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsLongitude)(),
    __metadata("design:type", Number)
], CreateTelemetryDto.prototype, "longitude", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Timestamp of reading' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateTelemetryDto.prototype, "timestamp", void 0);
//# sourceMappingURL=create-telemetry.dto.js.map