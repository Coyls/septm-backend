import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { GamePlayerFactory } from './domains/game-player.factory';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { GameRepository } from './respositories/game.repository';

@Module({
  controllers: [GameController],
  providers: [GameService, GameRepository, GamePlayerFactory, PrismaService],
})
export class GameModule {}
