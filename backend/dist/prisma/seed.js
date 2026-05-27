"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding FleetGuard Pro database...');
    const hashedAdmin = await bcrypt.hash('Admin@123', 10);
    const hashedSupervisor = await bcrypt.hash('Supervisor@123', 10);
    const hashedTech = await bcrypt.hash('Tech@123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@fleetguard.com' },
        update: {},
        create: { email: 'admin@fleetguard.com', name: 'Admin FleetGuard', password: hashedAdmin, role: client_1.Role.ADMIN },
    });
    const supervisor = await prisma.user.upsert({
        where: { email: 'supervisor@fleetguard.com' },
        update: {},
        create: { email: 'supervisor@fleetguard.com', name: 'Carlos Supervisor', password: hashedSupervisor, role: client_1.Role.SUPERVISOR },
    });
    const technician = await prisma.user.upsert({
        where: { email: 'tecnico@fleetguard.com' },
        update: {},
        create: { email: 'tecnico@fleetguard.com', name: 'Pedro Técnico', password: hashedTech, role: client_1.Role.TECHNICIAN },
    });
    const vehicleData = [
        { code: 'CAM-001', plate: 'ABC-123', site: 'Mina Norte', model: '797F', brand: 'Caterpillar', year: 2020, status: client_1.VehicleStatus.ACTIVE },
        { code: 'CAM-002', plate: 'DEF-456', site: 'Mina Norte', model: '795AC', brand: 'Caterpillar', year: 2019, status: client_1.VehicleStatus.ACTIVE },
        { code: 'CAM-003', plate: 'GHI-789', site: 'Mina Sur', model: 'T 284', brand: 'Liebherr', year: 2021, status: client_1.VehicleStatus.MAINTENANCE },
        { code: 'CAM-004', plate: 'JKL-012', site: 'Mina Sur', model: 'MT5500B', brand: 'Komatsu', year: 2018, status: client_1.VehicleStatus.ALERT },
        { code: 'CAM-005', plate: 'MNO-345', site: 'Planta Central', model: '796AC', brand: 'Caterpillar', year: 2022, status: client_1.VehicleStatus.ACTIVE },
        { code: 'CAM-006', plate: 'PQR-678', site: 'Planta Central', model: 'HD1500-8', brand: 'Komatsu', year: 2020, status: client_1.VehicleStatus.OFFLINE },
        { code: 'CAM-007', plate: 'STU-901', site: 'Mina Norte', model: 'NT2100', brand: 'Hitachi', year: 2021, status: client_1.VehicleStatus.ACTIVE },
        { code: 'CAM-008', plate: 'VWX-234', site: 'Mina Sur', model: '785D', brand: 'Caterpillar', year: 2019, status: client_1.VehicleStatus.ACTIVE },
    ];
    const vehicles = [];
    for (const v of vehicleData) {
        const vehicle = await prisma.vehicle.upsert({
            where: { code: v.code },
            update: {},
            create: {
                ...v,
                horometer: Math.round(Math.random() * 10000 + 1000),
                mileage: Math.round(Math.random() * 50000 + 5000),
                observations: 'Unidad en operación regular',
            },
        });
        vehicles.push(vehicle);
    }
    const maintenanceData = [
        {
            vehicleId: vehicles[0].id, userId: technician.id,
            type: client_1.MaintenanceType.PREVENTIVE, status: client_1.MaintenanceStatus.COMPLETED,
            system: 'Motor', description: 'Cambio de aceite y filtros', severity: client_1.AlertSeverity.LOW,
            scheduledDate: new Date(Date.now() - 7 * 86400000), completedDate: new Date(Date.now() - 6 * 86400000), cost: 1500,
        },
        {
            vehicleId: vehicles[1].id, userId: technician.id,
            type: client_1.MaintenanceType.CORRECTIVE, status: client_1.MaintenanceStatus.IN_PROGRESS,
            system: 'Frenos', description: 'Reemplazo de pastillas de freno', severity: client_1.AlertSeverity.HIGH,
            scheduledDate: new Date(), cost: 3200,
        },
        {
            vehicleId: vehicles[2].id, userId: supervisor.id,
            type: client_1.MaintenanceType.PREVENTIVE, status: client_1.MaintenanceStatus.SCHEDULED,
            system: 'Sistema Hidráulico', description: 'Revisión sistema hidráulico completa', severity: client_1.AlertSeverity.MEDIUM,
            scheduledDate: new Date(Date.now() + 3 * 86400000),
        },
        {
            vehicleId: vehicles[4].id, userId: technician.id,
            type: client_1.MaintenanceType.PREDICTIVE, status: client_1.MaintenanceStatus.SCHEDULED,
            system: 'Transmisión', description: 'Análisis vibración y lubricación transmisión', severity: client_1.AlertSeverity.LOW,
            scheduledDate: new Date(Date.now() + 7 * 86400000), cost: 800,
        },
    ];
    for (const m of maintenanceData) {
        await prisma.maintenance.create({ data: m });
    }
    const alertData = [
        { vehicleId: vehicles[3].id, type: 'HIGH_TEMPERATURE', severity: client_1.AlertSeverity.HIGH, status: client_1.AlertStatus.ACTIVE, message: 'Temperatura del motor excede límite: 105°C', value: 105, threshold: 95 },
        { vehicleId: vehicles[0].id, type: 'LOW_FUEL', severity: client_1.AlertSeverity.MEDIUM, status: client_1.AlertStatus.ACKNOWLEDGED, message: 'Nivel de combustible bajo: 15%', value: 15, threshold: 20 },
        { vehicleId: vehicles[1].id, type: 'HIGH_RPM', severity: client_1.AlertSeverity.LOW, status: client_1.AlertStatus.RESOLVED, message: 'RPM elevado detectado: 2800 rpm', value: 2800, threshold: 2500, resolvedAt: new Date() },
        { vehicleId: vehicles[3].id, type: 'LOW_PRESSURE', severity: client_1.AlertSeverity.CRITICAL, status: client_1.AlertStatus.ACTIVE, message: 'Presión de aceite crítica: 28 PSI', value: 28, threshold: 40 },
        { vehicleId: vehicles[6].id, type: 'FAULT_CODE', severity: client_1.AlertSeverity.HIGH, status: client_1.AlertStatus.ACTIVE, message: 'Código de falla detectado: P0217', value: undefined, threshold: undefined },
    ];
    for (const a of alertData) {
        await prisma.alert.create({
            data: { ...a, createdAt: new Date(Date.now() - Math.random() * 48 * 3600000) },
        });
    }
    console.log('✅ Database seeded successfully!');
    console.log('');
    console.log('👤 Demo Users:');
    console.log('   admin@fleetguard.com       / Admin@123       (ADMIN)');
    console.log('   supervisor@fleetguard.com  / Supervisor@123  (SUPERVISOR)');
    console.log('   tecnico@fleetguard.com     / Tech@123        (TECHNICIAN)');
    console.log('');
    console.log(`🚛 ${vehicles.length} vehicles created`);
}
main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
//# sourceMappingURL=seed.js.map