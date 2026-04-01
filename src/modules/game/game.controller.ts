import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import type { RequestWithUser } from 'src/common/types/express';
import { CreateGameDto } from './dto/create-game.dto';
import { UpsertGameScoreDto } from './dto/upsert-game-score.dto';
import { GameService } from './game.service';

@Controller('game')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post()
  create(@Req() req: RequestWithUser, @Body() createGameDto: CreateGameDto) {
    return this.gameService.create(req.user.userId, createGameDto);
  }

  @Post(':gameId/score')
  upsertScore(
    @Req() req: RequestWithUser,
    @Param('gameId') gameId: string,
    @Body() upsertGameScoreDto: UpsertGameScoreDto,
  ) {
    return this.gameService.upsertScore(
      req.user.userId,
      gameId,
      upsertGameScoreDto,
    );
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
