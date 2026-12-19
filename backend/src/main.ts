import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const { allowedOrigins } = configureApp(app);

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
