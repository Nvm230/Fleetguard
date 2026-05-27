import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: {
      origin: ['http://localhost:3000', 'http://localhost', 'http://127.0.0.1:3000'],
      credentials: true,
    },
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  app.useWebSocketAdapter(new IoAdapter(app));

  const config = new DocumentBuilder()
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

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');
  console.log(`\n🚀 FleetGuard Pro API: http://localhost:${port}/api`);
  console.log(`📚 Swagger Docs:       http://localhost:${port}/api/docs`);
  console.log(`🔌 WebSocket:          ws://localhost:${port}/fleet\n`);
}
bootstrap();
