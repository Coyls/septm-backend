import { Injectable } from '@nestjs/common';
import { ExtensionId } from 'prisma/generated/client';
import { PrismaService } from 'src/prisma.service';
import { GamePlayer } from '../domains/game-player.factory';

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
    const extensionIdsWithVanilla = [ExtensionId.VANILLA, ...extensionIds];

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
    });
  }
}
