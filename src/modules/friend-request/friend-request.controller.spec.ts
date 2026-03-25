import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { FriendRequestController } from './friend-request.controller';
import { FriendRequestService } from './friend-request.service';

describe('FriendRequestController', () => {
  let controller: FriendRequestController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FriendRequestController],
      providers: [
        {
          provide: FriendRequestService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<FriendRequestController>(FriendRequestController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
