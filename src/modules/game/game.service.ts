import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GameStatus, PointTypeId } from 'prisma/generated/client';
import { GamePlayerFactory } from './domains/game-player.factory';
import { CreateGameDto } from './dto/create-game.dto';
import { UpsertGameScoreDto } from './dto/upsert-game-score.dto';
import { withVanillaExtension } from './game.utils';
import { GameRepository } from './respositories/game.repository';

@Injectable()
export class GameService {
  constructor(
    private readonly gamerepository: GameRepository,
    private readonly gamePlayerFactory: GamePlayerFactory,
  ) {}

  getOptions() {
    return this.gamerepository.findGameCreationOptions();
  }

  create(userId: string, createGameDto: CreateGameDto) {
    const { extensionIds, players } = createGameDto;

    if (players.length < 3) {
      throw new BadRequestException({
        code: 'NOT_ENOUGHT_PLAYERS',
        message: 'Not enought player',
      });
    }

    const gamePlayers = players.map(
      ({ userId, email, name, wonderId, wonderSide }) =>
        this.gamePlayerFactory.create({
          userId,
          email,
          name,
          wonderId,
          wonderSide,
        }),
    );

    return this.gamerepository.createNewGame({
      userId,
      extensionIds: extensionIds,
      gamePlayers,
    });
  }

  async upsertScore(userId: string, gameId: string, dto: UpsertGameScoreDto) {
    const game = await this.gamerepository.findGameForScoring(gameId);

    if (!game) {
      throw new NotFoundException({
        code: 'GAME_NOT_FOUND',
        message: 'Game not found',
      });
    }

    if (game.createdById !== userId) {
      throw new ForbiddenException({
        code: 'FORBIDDEN',
        message: 'Only the game creator can submit scores',
      });
    }

    if (![GameStatus.STARTED, GameStatus.FINISHED].includes(game.status)) {
      throw new BadRequestException({
        code: 'INVALID_GAME_STATUS',
        message: `Game status ${game.status} is not compatible with score finalization`,
      });
    }

    const payloadPlayerIds = dto.players.map((player) => player.playerId);
    const uniquePayloadPlayerIds = new Set(payloadPlayerIds);
    if (uniquePayloadPlayerIds.size !== payloadPlayerIds.length) {
      throw new BadRequestException({
        code: 'DUPLICATE_PLAYER_IN_PAYLOAD',
        message: 'Each player must appear only once in score payload',
      });
    }

    const gamePlayerIds = new Set(game.players.map((player) => player.id));
    const unknownPlayerIds = payloadPlayerIds.filter(
      (playerId) => !gamePlayerIds.has(playerId),
    );

    if (unknownPlayerIds.length > 0) {
      throw new BadRequestException({
        code: 'PLAYER_NOT_IN_GAME',
        message: `Some players are not part of this game: ${unknownPlayerIds.join(', ')}`,
      });
    }

    if (payloadPlayerIds.length !== game.players.length) {
      throw new BadRequestException({
        code: 'MISSING_PLAYER_SCORE',
        message: 'All game players must have a score to finalize the game',
      });
    }

    for (const player of dto.players) {
      const pointTypeIds = player.points.map((point) => point.pointTypeId);
      const uniquePointTypeIds = new Set(pointTypeIds);

      if (pointTypeIds.length !== uniquePointTypeIds.size) {
        throw new BadRequestException({
          code: 'DUPLICATE_POINT_TYPE_FOR_PLAYER',
          message: `Each pointTypeId must be unique for player ${player.playerId}`,
        });
      }
    }

    const extensionIds = game.gameExtensions.map((item) => item.extensionId);
    const uniqueExtensionIds = withVanillaExtension(extensionIds);

    const allowedPointTypes =
      await this.gamerepository.findAllowedPointTypeIdsByExtensionIds(
        uniqueExtensionIds,
      );
    const allowedPointTypeIds = new Set<PointTypeId>(
      allowedPointTypes.map((pointType) => pointType.id),
    );

    for (const player of dto.players) {
      const forbiddenPointTypes = player.points
        .map((point) => point.pointTypeId)
        .filter((pointTypeId) => !allowedPointTypeIds.has(pointTypeId));

      if (forbiddenPointTypes.length > 0) {
        throw new BadRequestException({
          code: 'POINT_TYPE_NOT_ALLOWED',
          message: `Some pointTypeId are not allowed for player ${player.playerId}: ${forbiddenPointTypes.join(', ')}`,
        });
      }
    }

    return this.gamerepository.upsertScoresAndFinalizeGame({
      gameId,
      players: dto.players,
    });
  }
}
