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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const telemetry_service_1 = require("./telemetry.service");
const create_telemetry_dto_1 = require("./dto/create-telemetry.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let TelemetryController = class TelemetryController {
    telemetryService;
    constructor(telemetryService) {
        this.telemetryService = telemetryService;
    }
    create(createTelemetryDto) {
        return this.telemetryService.create(createTelemetryDto);
    }
    getDashboardStats() {
        return this.telemetryService.getDashboardStats();
    }
    findByVehicle(vehicleId, startDate, endDate, limit) {
        return this.telemetryService.findByVehicle(vehicleId, startDate, endDate, limit);
    }
    getLatest(vehicleId) {
        return this.telemetryService.getLatest(vehicleId);
    }
};
exports.TelemetryController = TelemetryController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Ingest new telemetry data (simulated sensor or hardware)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_telemetry_dto_1.CreateTelemetryDto]),
    __metadata("design:returntype", void 0)
], TelemetryController.prototype, "create", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.Get)('stats/dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get averages and data points for dashboard metrics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TelemetryController.prototype, "getDashboardStats", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.Get)('vehicle/:vehicleId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get telemetry history for a vehicle' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: false, description: 'ISO 8601 start date' }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: false, description: 'ISO 8601 end date' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Max number of results to return', type: Number }),
    __param(0, (0, common_1.Param)('vehicleId')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number]),
    __metadata("design:returntype", void 0)
], TelemetryController.prototype, "findByVehicle", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.Get)('vehicle/:vehicleId/latest'),
    (0, swagger_1.ApiOperation)({ summary: 'Get the latest telemetry reading for a vehicle' }),
    __param(0, (0, common_1.Param)('vehicleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TelemetryController.prototype, "getLatest", null);
exports.TelemetryController = TelemetryController = __decorate([
    (0, swagger_1.ApiTags)('telemetry'),
    (0, common_1.Controller)('telemetry'),
    __metadata("design:paramtypes", [telemetry_service_1.TelemetryService])
], TelemetryController);
//# sourceMappingURL=telemetry.controller.js.map