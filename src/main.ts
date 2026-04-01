import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception/http-exception.filter';
import { sessionIdMiddleware } from './common/middleware/session-id/session-id.middleware';
import { csrf } from './common/security/csrf';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('HttpExceptionFilter');

  app.use(helmet());
  app.use(cookieParser());
  app.use(sessionIdMiddleware);

  const { doubleCsrfProtection } = csrf;
  app.use(doubleCsrfProtection);

  app.setGlobalPrefix('api/v1', { exclude: ['/health'] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter(logger));
  app.enableShutdownHooks();
  const corsOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ credentials: true, origin: corsOrigins });
  await app.listen(process.env.PORT ?? 3000);
}

const bootstrapLogger = new Logger('Bootstrap');

bootstrap().catch((err) => {
  const stack = err instanceof Error ? err.stack : undefined;
  bootstrapLogger.error('Application failed to start', stack);
  process.exit(1);
});
