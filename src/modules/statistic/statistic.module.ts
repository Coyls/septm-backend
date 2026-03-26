import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { StatisticController } from './statistic.controller';
import { StatisticRepository } from './statistic.repository';
import { StatisticService } from './statistic.service';

@Module({
  controllers: [StatisticController],
  providers: [StatisticService, StatisticRepository, PrismaService],
})
export class StatisticModule {}
