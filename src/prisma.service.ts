import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../prisma/generated/client';
import type { Env } from './config/env.schema';
import { getEnv } from './config/env.schema';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor(private readonly config: ConfigService<Env>) {
    const databaseUrl = getEnv(config, 'DATABASE_URL');

    if (!databaseUrl) {
      throw new Error('DATABASE_URL is missing');
    }

    const adapter = new PrismaPg({ connectionString: databaseUrl });
    super({ adapter });
  }
}
