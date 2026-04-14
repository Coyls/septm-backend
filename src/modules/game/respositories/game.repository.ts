import { Injectable } from '@nestjs/common';
import {
  ExtensionId,
  GameStatus,
  PointTypeId,
  Prisma,
} from 'prisma/generated/client';
import { PrismaService } from 'src/prisma.service';
import { GamePlayer } from '../domains/game-player.factory';
import { withVanillaExtension } from '../game.utils';

@Injectable()
export class GameRepository {
  constructor(private prisma: PrismaService) {}

  async createNewGame({
    userId,
    extensionIds,
    gamePlayers,
  }: {
    userId: string;
    extensionIds: ExtensionId[];
    gamePlayers: GamePlayer[];
  }) {
    const extensionIdsWithVanilla = withVanillaExtension(extensionIds);

    return this.prisma.game.create({
      data: {
        createdById: userId,
        gameExtensions: {
          createMany: {
            data: extensionIdsWithVanilla.map((extensionId) => ({
              extensionId,
            })),
            skipDuplicates: true,
          },
        },
        players: {
          createMany: {
            data: gamePlayers.map((gamePlayer) => ({
              name: gamePlayer.name,
              wonderId: gamePlayer.wonderId,
              userId: gamePlayer.userId,
              side: gamePlayer.wonderSide,
              unknownEmail: gamePlayer.email,
            })),
          },
        },
      },
      include: {
        players: {
          select: { id: true, name: true },
        },
      },
    });
  }

  findGameForScoring(gameId: string) {
    return this.prisma.game.findUnique({
      where: { id: gameId },
      select: {
        id: true,
        status: true,
        createdById: true,
        players: {
          select: {
            id: true,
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

  findAllowedPointTypeIdsByExtensionIds(extensionIds: ExtensionId[]) {
    return this.prisma.pointType.findMany({
      where: {
        extensionId: {
          in: extensionIds,
        },
      },
      select: {
        id: true,
      },
    });
  }

  async findGameCreationOptions() {
    const [extensions, wonders] = await Promise.all([
      this.prisma.extension.findMany({
        select: {
          id: true,
          name: true,
        },
      }),
      this.prisma.wonder.findMany({
        select: {
          id: true,
          name: true,
          extensionId: true,
          sides: {
            select: {
              side: true,
              requires: {
                select: {
                  extensionId: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      extensions,
      wonders: wonders.map((wonder) => ({
        id: wonder.id,
        name: wonder.name,
        extensionId: wonder.extensionId,
        sides: wonder.sides.map((wonderSide) => ({
          side: wonderSide.side,
          requiredExtensions: wonderSide.requires.map((r) => r.extensionId),
        })),
      })),
    };
  }

  async upsertScoresAndFinalizeGame({
    gameId,
    players,
  }: {
    gameId: string;
    players: {
      playerId: string;
      coins: number;
      points: { pointTypeId: PointTypeId; points: number }[];
    }[];
  }) {
    const tx: Prisma.PrismaPromise<unknown>[] = [];

    tx.push(
      this.prisma.point.deleteMany({
        where: { playerId: { in: players.map((player) => player.playerId) } },
      }),
    );

    for (const player of players) {
      tx.push(
        this.prisma.player.update({
          where: { id: player.playerId },
          data: { coins: player.coins },
        }),
      );

      if (player.points.length > 0) {
        tx.push(
          this.prisma.point.createMany({
            data: player.points.map((point) => ({
              playerId: player.playerId,
              pointTypeId: point.pointTypeId,
              points: point.points,
            })),
          }),
        );
      }
    }

    tx.push(
      this.prisma.game.update({
        where: { id: gameId },
        data: { status: GameStatus.FINISHED },
      }),
    );

    await this.prisma.$transaction(tx);

    return this.prisma.game.findUnique({
      where: { id: gameId },
      select: {
        id: true,
        status: true,
      },
    });
  }
}
