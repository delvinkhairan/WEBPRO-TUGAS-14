import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

function parseAllowedOrigins(): string[] {
  const raw = process.env.CORS_ORIGINS || '';
  const list = raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (list.length === 0 && process.env.NODE_ENV !== 'production') {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }

  return list;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const allowedOrigins = parseAllowedOrigins();

  app.enableCors({
    origin: (origin, callback) => {
      // Izinkan permintaan tanpa header Origin (health check, curl, Swagger same-origin)
      if (!origin) {
        return callback(null, true);
      }
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      console.warn(`[CORS] Blocked disallowed origin: ${origin}`);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('PustakaHub REST API + AI Integration')
    .setDescription(
      'REST API Katalog Buku Digital Production dengan NestJS, Prisma ORM, Managed PostgreSQL, JWT Auth, dan Integrasi AI Human-in-the-Loop (Pekan 14).',
    )
    .setVersion('1.4')
    .addBearerAuth()
    .addTag('health')
    .addTag('auth')
    .addTag('books')
    .addTag('ai')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document);

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(
    `PustakaHub API listening on 0.0.0.0:${port} (NODE_ENV=${process.env.NODE_ENV || 'development'})`,
  );
  console.log(
    `Allowed CORS origins: ${allowedOrigins.length > 0 ? allowedOrigins.join(', ') : '(none)'}`,
  );
}
bootstrap();
