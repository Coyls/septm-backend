import type { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { CONSTS_AUTH } from './constants/auth.const';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']).default('development'),

  DATABASE_URL: z.string().min(1),

  JWT_ACCESS_SECRET: z.string().min(1),
  JWT_ACCESS_EXPIRES_IN: z
    .number()
    .default(CONSTS_AUTH.cookies.accessToken.options.expireIn), // 15m

  JWT_REFRESH_SECRET: z.string().min(1),
  JWT_REFRESH_EXPIRES_IN: z
    .number()
    .default(CONSTS_AUTH.cookies.refreshToken.options.expireIn), // 30d
  REFRESH_TOKEN_HASH_SECRET: z.string().min(1),

  JWT_ISSUER: z.string().min(1),
  JWT_AUDIENCE: z.string().min(1),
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
