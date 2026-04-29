import type { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { ENV_DEFAULTS } from './env.defaults';

const PLACEHOLDER_PATTERNS = ['change-me', 'dev-only'];
const PRODUCTION_SECRETS: Array<
  | 'JWT_ACCESS_SECRET'
  | 'JWT_REFRESH_SECRET'
  | 'REFRESH_TOKEN_HASH_SECRET'
  | 'CSRF_SECRET'
  | 'EMAIL_VERIFICATION_SECRET'
  | 'PASSWORD_RESET_SECRET'
> = [
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'REFRESH_TOKEN_HASH_SECRET',
  'CSRF_SECRET',
  'EMAIL_VERIFICATION_SECRET',
  'PASSWORD_RESET_SECRET',
];

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production']).default('development'),

    DATABASE_URL: z.string().min(1),
    DATABASE_POOL_MAX: z.coerce.number().int().positive().default(10),

    JWT_ACCESS_SECRET: z.string().min(1),
    JWT_ACCESS_EXPIRES_IN: z.coerce
      .number()
      .int()
      .positive()
      .default(ENV_DEFAULTS.JWT_ACCESS_EXPIRES_IN),

    JWT_REFRESH_SECRET: z.string().min(1),
    JWT_REFRESH_EXPIRES_IN: z.coerce
      .number()
      .int()
      .positive()
      .default(ENV_DEFAULTS.JWT_REFRESH_EXPIRES_IN),
    REFRESH_TOKEN_HASH_SECRET: z.string().min(1),

    JWT_ISSUER: z.string().min(1),
    JWT_AUDIENCE: z.string().min(1),

    CORS_ORIGINS: z
      .string()
      .min(1)
      .transform((val) => val.split(',').map((o) => o.trim())),

    CSRF_SECRET: z.string().min(1),
    CRCF_EXPIRES_IN: z.coerce
      .number()
      .int()
      .positive()
      .default(ENV_DEFAULTS.CRCF_EXPIRES_IN),

    RESEND_API_KEY: z.string().min(1),
    MAIL_FROM: z.email(),
    FRONTEND_URL: z.url(),
    EMAIL_VERIFICATION_SECRET: z.string().min(1),
    EMAIL_VERIFICATION_EXPIRES_IN: z.coerce
      .number()
      .int()
      .positive()
      .default(ENV_DEFAULTS.EMAIL_VERIFICATION_EXPIRES_IN),

    PASSWORD_RESET_SECRET: z.string().min(1),
    PASSWORD_RESET_EXPIRES_IN: z.coerce
      .number()
      .int()
      .positive()
      .default(ENV_DEFAULTS.PASSWORD_RESET_EXPIRES_IN),

    SENTRY_DSN: z.url().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== 'production') return;
    for (const key of PRODUCTION_SECRETS) {
      const value = env[key];
      if (PLACEHOLDER_PATTERNS.some((p) => value.includes(p))) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: `"${key}" contains a placeholder value — set a real secret before deploying to production`,
        });
      }
    }
  });

export const validate = (config: Record<string, unknown>) => {
  const validated = envSchema.parse(config);
  return validated;
};

export type Env = z.infer<typeof envSchema>;

export function getEnv<K extends keyof Env>(
  config: ConfigService<Env>,
  key: K,
): Env[K] {
  return config.getOrThrow<Env[K]>(key);
}
