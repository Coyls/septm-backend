import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'prisma/generated/client';
import type { Env } from './config/env.schema';
import { getEnv } from './config/env.schema';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor(private readonly config: ConfigService<Env>) {
    const databaseUrl = getEnv(config, 'DATABASE_URL');

    if (!databaseUrl) {
      throw new Error('DATABASE_URL is missing');
    }

    const poolMax = getEnv(config, 'DATABASE_POOL_MAX');

    const adapter = new PrismaPg({
      connectionString: databaseUrl,
      max: poolMax,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
    });
    super({ adapter });
  }
}
