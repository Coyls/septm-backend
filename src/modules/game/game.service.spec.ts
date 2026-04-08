import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { GameService } from './game.service';
import { GamePlayerFactory } from './domains/game-player.factory';
import { GameRepository } from './respositories/game.repository';

describe('GameService', () => {
  let service: GameService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GameService,
        { provide: GameRepository, useValue: {} },
        { provide: GamePlayerFactory, useValue: {} },
      ],
    }).compile();

    service = module.get<GameService>(GameService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
