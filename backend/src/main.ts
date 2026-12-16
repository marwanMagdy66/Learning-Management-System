import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  console.log('[BOOT] Starting NestJS bootstrap');

  try {
    console.log('[BOOT] Creating Nest application');

    const app = await NestFactory.create(AppModule);
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
    app.use(cookieParser());

    console.log('[BOOT] Nest application created');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.enableCors({
      origin: [
        'http://localhost:8443',
        'https://lms-frontend-flame-nu.vercel.app',
      ],
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
      credentials: true,
    });

    console.log('[BOOT] Starting app.listen');

    await app.listen(process.env.PORT ?? 4000, '0.0.0.0');

    console.log('[BOOT] NestJS is listening');
  } catch (error) {
    console.error('[BOOT ERROR]', error);
    throw error;
  }
}

bootstrap().catch((error) => {
  console.error('[FATAL BOOTSTRAP ERROR]', error);
  process.exit(1);
});
