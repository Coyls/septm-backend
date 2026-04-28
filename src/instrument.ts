import * as Sentry from '@sentry/nestjs';
import 'dotenv/config';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  enabled: !!process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? 'development',
  sendDefaultPii: false,
  beforeSend(event, hint) {
    const status = (hint?.originalException as { status?: number })?.status;
    if (status !== undefined && status < 500) return null;
    return event;
  },
});
