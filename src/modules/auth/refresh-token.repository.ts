import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class RefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(params: {
    sid: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    const { sid: id, userId, tokenHash, expiresAt } = params;
    return this.prisma.refreshToken.create({
      data: {
        id,
        userId,
        tokenHash,
        expiresAt,
      },
    });
  }

  async revoke(sid: string) {
    return this.prisma.refreshToken.deleteMany({ where: { id: sid } });
  }

  async findById(sid: string) {
    return this.prisma.refreshToken.findFirst({ where: { id: sid } });
  }
}
