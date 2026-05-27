"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_socket_io_1 = require("@nestjs/platform-socket.io");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        cors: {
            origin: ['http://localhost:3000', 'http://localhost', 'http://127.0.0.1:3000'],
            credentials: true,
        },
    });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: false,
        transform: true,
    }));
    app.useWebSocketAdapter(new platform_socket_io_1.IoAdapter(app));
    const config = new swagger_1.DocumentBuilder()
        .setTitle('FleetGuard Pro API')
        .setDescription('🚛 Heavy Fleet Telemetry & Monitoring Platform REST API')
        .setVersion('1.0.0')
        .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'access-token')
        .addTag('auth', 'Authentication & authorization')
        .addTag('vehicles', 'Vehicle management')
        .addTag('telemetry', 'Real-time telemetry ingestion & history')
        .addTag('alerts', 'Automated alert system')
        .addTag('maintenance', 'Maintenance scheduling & tracking')
        .addTag('reports', 'Report generation & export')
        .addTag('simulator', 'Data simulator control')
        .addTag('users', 'User management')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: { persistAuthorization: true },
    });
    const port = process.env.PORT || 3001;
    await app.listen(port, '0.0.0.0');
    console.log(`\n🚀 FleetGuard Pro API: http://localhost:${port}/api`);
    console.log(`📚 Swagger Docs:       http://localhost:${port}/api/docs`);
    console.log(`🔌 WebSocket:          ws://localhost:${port}/fleet\n`);
}
bootstrap();
//# sourceMappingURL=main.js.map