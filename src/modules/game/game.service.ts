import { Injectable } from '@nestjs/common';
import { GamePlayerFactory } from './domains/game-player.factory';
import { CreateGameDto } from './dto/create-game.dto';
import { GameRepository } from './respositories/game.repository';

@Injectable()
export class GameService {
  constructor(
    private readonly gamerepository: GameRepository,
    private readonly gamePlayerFactory: GamePlayerFactory,
  ) {}

  create(createGameDto: CreateGameDto) {
    const { createdByUserId, extensionIds, players } = createGameDto;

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
      userId: createdByUserId,
      extensionIds: extensionIds,
      gamePlayers,
    });
  }
}
