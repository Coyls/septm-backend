import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import type { RequestWithUser } from '../../common/types/express';
import { CreateFriendRequestDto } from './dto/create-friend-request.dto';
import { FriendRequestService } from './friend-request.service';

@Controller('friend-request')
export class FriendRequestController {
  constructor(private readonly friendRequestService: FriendRequestService) {}

  @Post('invite')
  sendRequest(
    @Req() req: RequestWithUser,
    @Body() createFriendRequestDto: CreateFriendRequestDto,
  ) {
    return this.friendRequestService.sendRequest(
      req.user.userId,
      createFriendRequestDto,
    );
  }

  @Get('received')
  getReceived(@Req() req: RequestWithUser) {
    return this.friendRequestService.getReceivedRequests(req.user.userId);
  }

  @Get('sent')
  getSent(@Req() req: RequestWithUser) {
    return this.friendRequestService.getSentRequests(req.user.userId);
  }

  @Get('friends')
  getFriends(@Req() req: RequestWithUser) {
    return this.friendRequestService.getFriends(req.user.userId);
  }

  @Get('status/:targetUserId')
  getStatus(
    @Req() req: RequestWithUser,
    @Param('targetUserId') targetUserId: string,
  ) {
    return this.friendRequestService.getRelationshipStatus(
      req.user.userId,
      targetUserId,
    );
  }

  @Patch(':senderId/accept')
  accept(@Req() req: RequestWithUser, @Param('senderId') senderId: string) {
    return this.friendRequestService.acceptRequest(req.user.userId, senderId);
  }

  @Delete(':senderId/reject')
  reject(@Req() req: RequestWithUser, @Param('senderId') senderId: string) {
    return this.friendRequestService.rejectRequest(req.user.userId, senderId);
  }

  @Delete(':receiverId/cancel')
  cancel(@Req() req: RequestWithUser, @Param('receiverId') receiverId: string) {
    return this.friendRequestService.cancelRequest(req.user.userId, receiverId);
  }

  @Delete('friends/:friendId')
  removeFriend(
    @Req() req: RequestWithUser,
    @Param('friendId') friendId: string,
  ) {
    return this.friendRequestService.removeFriend(req.user.userId, friendId);
  }
}
