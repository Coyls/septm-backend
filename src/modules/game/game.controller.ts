import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateGameDto } from './dto/create-game.dto';
import { UpsertGameScoreDto } from './dto/upsert-game-score.dto';
import { GameService } from './game.service';

@Controller('game')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post()
  create(@Body() createGameDto: CreateGameDto) {
    return this.gameService.create(createGameDto);
  }

  @Post(':gameId/score')
  upsertScore(
    @Param('gameId') gameId: string,
    @Body() upsertGameScoreDto: UpsertGameScoreDto,
  ) {
    return this.gameService.upsertScore(gameId, upsertGameScoreDto);
  }

  @Get()
  options() {
    /**
     * TODO: Retourner les param lié à la création d'une partie :
     *  - Extensions
     *  - Wonders
     *  - Friends
     */
    return true;
  }
}
