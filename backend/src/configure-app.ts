import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function parseAllowedOrigins(): string[] {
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

export function configureApp(app: INestApplication) {
  const allowedOrigins = parseAllowedOrigins();

  app.enableCors({
    origin: (origin, callback) => {
      // Izinkan request tanpa header Origin (health check, curl, server-to-server)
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
  const swaggerOptions = process.env.VERCEL
    ? {
        customCssUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
        customJs: [
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.js',
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.js',
        ],
      }
    : undefined;

  SwaggerModule.setup('api', app, document, swaggerOptions);

  return { allowedOrigins };
}
