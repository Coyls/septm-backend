import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateFriendRequestDto } from './dto/create-friend-request.dto';
import { FriendRequestRepository } from './friend-request.repository';

@Injectable()
export class FriendRequestService {
  constructor(
    private readonly friendRequestRepository: FriendRequestRepository,
  ) {}

  async sendRequest(currentUserId: string, dto: CreateFriendRequestDto) {
    const receiverId = dto.receiverId;

    if (currentUserId === receiverId) {
      throw new BadRequestException({
        code: 'CANNOT_SEND_TO_SELF',
        message: 'You cannot send a friend request to yourself',
      });
    }

    const receiver =
      await this.friendRequestRepository.findUserById(receiverId);
    if (!receiver) {
      throw new NotFoundException({
        code: 'RECEIVER_NOT_FOUND',
        message: 'Receiver user not found',
      });
    }

    const areFriends = await this.friendRequestRepository.areFriends(
      currentUserId,
      receiverId,
    );
    if (areFriends) {
      throw new ConflictException({
        code: 'ALREADY_FRIENDS',
        message: 'You are already friends',
      });
    }

    const existingOutgoing =
      await this.friendRequestRepository.findFriendRequest(
        currentUserId,
        receiverId,
      );
    if (existingOutgoing) {
      throw new ConflictException({
        code: 'REQUEST_ALREADY_EXISTS',
        message: `A friend request already exists with status ${existingOutgoing.status}`,
      });
    }

    const existingIncoming =
      await this.friendRequestRepository.findPendingIncomingRequest(
        receiverId,
        currentUserId,
      );

    if (existingIncoming && existingIncoming.status === 'PENDING') {
      throw new ConflictException({
        code: 'INCOMING_REQUEST_ALREADY_EXISTS',
        message: 'This user already sent you a friend request',
      });
    }

    return this.friendRequestRepository.createPendingRequest(
      currentUserId,
      receiverId,
    );
  }

  getReceivedRequests(currentUserId: string) {
    return this.friendRequestRepository.getReceivedPendingRequests(
      currentUserId,
    );
  }

  getSentRequests(currentUserId: string) {
    return this.friendRequestRepository.getSentPendingRequests(currentUserId);
  }

  getFriends(currentUserId: string) {
    return this.friendRequestRepository.getFriends(currentUserId);
  }

  async acceptRequest(currentUserId: string, senderId: string) {
    if (senderId === currentUserId) {
      throw new BadRequestException({
        code: 'INVALID_SENDER',
        message: 'Sender cannot be the current user',
      });
    }

    const accepted = await this.friendRequestRepository.acceptRequest(
      senderId,
      currentUserId,
    );

    if (!accepted) {
      throw new NotFoundException({
        code: 'PENDING_REQUEST_NOT_FOUND',
        message: 'Pending friend request not found',
      });
    }

    return accepted;
  }

  async rejectRequest(currentUserId: string, senderId: string) {
    try {
      return await this.friendRequestRepository.rejectRequest(
        senderId,
        currentUserId,
      );
    } catch {
      throw new NotFoundException({
        code: 'PENDING_REQUEST_NOT_FOUND',
        message: 'Pending friend request not found',
      });
    }
  }

  async cancelRequest(currentUserId: string, receiverId: string) {
    try {
      return await this.friendRequestRepository.cancelRequest(
        currentUserId,
        receiverId,
      );
    } catch {
      throw new NotFoundException({
        code: 'PENDING_REQUEST_NOT_FOUND',
        message: 'Pending friend request not found',
      });
    }
  }

  async removeFriend(currentUserId: string, friendId: string) {
    if (currentUserId === friendId) {
      throw new BadRequestException({
        code: 'INVALID_FRIEND',
        message: 'You cannot remove yourself',
      });
    }

    const removed = await this.friendRequestRepository.removeFriend(
      currentUserId,
      friendId,
    );

    if (!removed) {
      throw new NotFoundException({
        code: 'FRIENDSHIP_NOT_FOUND',
        message: 'Friendship not found',
      });
    }

    return { success: true };
  }

  getRelationshipStatus(currentUserId: string, targetUserId: string) {
    if (currentUserId === targetUserId) {
      return { state: 'SELF' };
    }

    return this.friendRequestRepository.getRelationshipStatus(
      currentUserId,
      targetUserId,
    );
  }
}
