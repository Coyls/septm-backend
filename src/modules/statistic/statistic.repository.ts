import { Injectable } from '@nestjs/common';
import { GameStatus, Prisma } from 'prisma/generated/client';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class StatisticRepository {
  constructor(private readonly prisma: PrismaService) {}

  findFinishedGamesForStats(params?: {
    from?: Date;
    to?: Date;
    userId?: string;
  }) {
    const where: Prisma.GameWhereInput = {
      status: GameStatus.FINISHED,
      ...(params?.from || params?.to
        ? {
            createdAt: {
              ...(params.from ? { gte: params.from } : {}),
              ...(params.to ? { lte: params.to } : {}),
            },
          }
        : {}),
      ...(params?.userId
        ? {
            players: {
              some: {
                userId: params.userId,
              },
            },
          }
        : {}),
    };

    return this.prisma.game.findMany({
      where,
      select: {
        id: true,
        createdAt: true,
        players: {
          select: {
            id: true,
            userId: true,
            name: true,
            unknownEmail: true,
            wonderId: true,
            side: true,
            points: {
              select: {
                pointTypeId: true,
                points: true,
              },
            },
          },
        },
        gameExtensions: {
          select: {
            extensionId: true,
          },
        },
      },
    });
  }
}
