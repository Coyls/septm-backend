import './instrument';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import express from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception/http-exception.filter';
import { sessionIdMiddleware } from './common/middleware/session-id/session-id.middleware';
import { csrf } from './common/security/csrf';
import { CONSTS_APP } from './config/constants/app.consts';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('HttpExceptionFilter');

  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ limit: '100kb', extended: true }));
  app.use(cookieParser());
  app.use(sessionIdMiddleware);

  const { doubleCsrfProtection } = csrf;
  // Exempt /auth/refresh from CSRF — it's secured by RefreshAuthGuard (signed JWT + rotation)
  // and must be callable from the Next.js proxy without a browser-side CSRF token.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path === `${CONSTS_APP.apiPrefix}/auth/refresh`) {
      return next();
    }
    return doubleCsrfProtection(req, res, next);
  });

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
  const corsOrigin: boolean | string[] = corsOrigins.includes('*')
    ? true
    : corsOrigins;
  app.enableCors({ credentials: true, origin: corsOrigin });
  await app.listen(process.env.PORT ?? 3000);
}

const bootstrapLogger = new Logger('Bootstrap');

bootstrap().catch((err) => {
  const stack = err instanceof Error ? err.stack : undefined;
  bootstrapLogger.error('Application failed to start', stack);
  process.exit(1);
});
