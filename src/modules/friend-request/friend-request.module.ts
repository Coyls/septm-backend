import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { FriendRequestService } from './friend-request.service';
import { FriendRequestController } from './friend-request.controller';
import { FriendRequestRepository } from './friend-request.repository';

@Module({
  controllers: [FriendRequestController],
  providers: [FriendRequestService, FriendRequestRepository, PrismaService],
})
export class FriendRequestModule {}
