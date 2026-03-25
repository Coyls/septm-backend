import { Injectable } from '@nestjs/common';
import { FriendRequestStatus } from '../../../prisma/generated/client';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class FriendRequestRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Maps two user IDs to the `UserFriend` composite key (`userId`, `friendId`).
   * Use this for every insert/lookup/delete on an undirected pair so it matches the DB row.
   *
   * ADR-0001: one symmetric friendship is stored once as (min(idA,idB), max(idA,idB)).
   * @see docs/adr/adr-0001-userfriend-canonical-order.md
   */
  private canonicalUserFriendPair(idA: string, idB: string) {
    return idA < idB
      ? { userId: idA, friendId: idB }
      : { userId: idB, friendId: idA };
  }

  findUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
  }

  findFriendRequest(senderId: string, receiverId: string) {
    return this.prisma.friendRequest.findUnique({
      where: {
        senderId_receiverId: {
          senderId,
          receiverId,
        },
      },
    });
  }

  findPendingIncomingRequest(senderId: string, receiverId: string) {
    return this.prisma.friendRequest.findUnique({
      where: {
        senderId_receiverId: {
          senderId,
          receiverId,
        },
      },
      select: {
        senderId: true,
        receiverId: true,
        status: true,
      },
    });
  }

  createPendingRequest(senderId: string, receiverId: string) {
    return this.prisma.friendRequest.create({
      data: {
        senderId,
        receiverId,
        status: FriendRequestStatus.PENDING,
      },
      select: {
        senderId: true,
        receiverId: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async areFriends(userId: string, friendId: string): Promise<boolean> {
    const { userId: canonUserId, friendId: canonFriendId } =
      this.canonicalUserFriendPair(userId, friendId);

    const friendship = await this.prisma.userFriend.findUnique({
      where: {
        userId_friendId: {
          userId: canonUserId,
          friendId: canonFriendId,
        },
      },
      select: { userId: true },
    });

    return Boolean(friendship);
  }

  getReceivedPendingRequests(userId: string) {
    return this.prisma.friendRequest.findMany({
      where: {
        receiverId: userId,
        status: FriendRequestStatus.PENDING,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        senderId: true,
        receiverId: true,
        status: true,
        createdAt: true,
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });
  }

  getSentPendingRequests(userId: string) {
    return this.prisma.friendRequest.findMany({
      where: {
        senderId: userId,
        status: FriendRequestStatus.PENDING,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        senderId: true,
        receiverId: true,
        status: true,
        createdAt: true,
        receiver: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });
  }

  async getFriends(userId: string) {
    // ADR-0001: each friendship is one row; the viewer may appear in userId or friendId.
    // @see docs/adr/adr-0001-userfriend-canonical-order.md
    const rows = await this.prisma.userFriend.findMany({
      where: {
        OR: [{ userId }, { friendId: userId }],
      },
      orderBy: { createdAt: 'desc' },
      select: {
        userId: true,
        friendId: true,
        createdAt: true,
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
        friend: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });

    return rows.map((row) => ({
      createdAt: row.createdAt,
      friend: row.userId === userId ? row.friend : row.user,
    }));
  }

  async acceptRequest(senderId: string, receiverId: string) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.friendRequest.findUnique({
        where: {
          senderId_receiverId: {
            senderId,
            receiverId,
          },
        },
      });

      if (!request || request.status !== FriendRequestStatus.PENDING) {
        return null;
      }

      await tx.friendRequest.update({
        where: {
          senderId_receiverId: {
            senderId,
            receiverId,
          },
        },
        data: {
          status: FriendRequestStatus.ACCEPTED,
        },
      });

      await tx.userFriend.createMany({
        data: [this.canonicalUserFriendPair(senderId, receiverId)],
        skipDuplicates: true,
      });

      return {
        senderId,
        receiverId,
        status: FriendRequestStatus.ACCEPTED,
      };
    });
  }

  rejectRequest(senderId: string, receiverId: string) {
    return this.prisma.friendRequest.delete({
      where: {
        senderId_receiverId: {
          senderId,
          receiverId,
        },
      },
      select: {
        senderId: true,
        receiverId: true,
      },
    });
  }

  cancelRequest(senderId: string, receiverId: string) {
    return this.prisma.friendRequest.delete({
      where: {
        senderId_receiverId: {
          senderId,
          receiverId,
        },
      },
      select: {
        senderId: true,
        receiverId: true,
      },
    });
  }

  async removeFriend(userId: string, friendId: string) {
    return this.prisma.$transaction(async (tx) => {
      const { userId: canonUserId, friendId: canonFriendId } =
        this.canonicalUserFriendPair(userId, friendId);

      const deleted = await tx.userFriend.deleteMany({
        where: {
          userId: canonUserId,
          friendId: canonFriendId,
        },
      });

      await tx.friendRequest.deleteMany({
        where: {
          OR: [
            {
              senderId: userId,
              receiverId: friendId,
              status: FriendRequestStatus.ACCEPTED,
            },
            {
              senderId: friendId,
              receiverId: userId,
              status: FriendRequestStatus.ACCEPTED,
            },
          ],
        },
      });

      return deleted.count > 0;
    });
  }

  async getRelationshipStatus(currentUserId: string, targetUserId: string) {
    const { userId: canonUserId, friendId: canonFriendId } =
      this.canonicalUserFriendPair(currentUserId, targetUserId);

    const [isFriend, sent, received] = await this.prisma.$transaction([
      this.prisma.userFriend.findUnique({
        where: {
          userId_friendId: {
            userId: canonUserId,
            friendId: canonFriendId,
          },
        },
        select: { userId: true },
      }),
      this.prisma.friendRequest.findUnique({
        where: {
          senderId_receiverId: {
            senderId: currentUserId,
            receiverId: targetUserId,
          },
        },
        select: { status: true },
      }),
      this.prisma.friendRequest.findUnique({
        where: {
          senderId_receiverId: {
            senderId: targetUserId,
            receiverId: currentUserId,
          },
        },
        select: { status: true },
      }),
    ]);

    if (isFriend) {
      return { state: 'FRIENDS' as const };
    }

    if (sent?.status === FriendRequestStatus.PENDING) {
      return { state: 'REQUEST_SENT' as const };
    }

    if (received?.status === FriendRequestStatus.PENDING) {
      return { state: 'REQUEST_RECEIVED' as const };
    }

    return { state: 'NONE' as const };
  }
}
