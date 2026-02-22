import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class RefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(params: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    const { id, userId, tokenHash, expiresAt } = params;
    return this.prisma.refreshToken.create({
      data: {
        id,
        userId,
        tokenHash,
        expiresAt,
      },
    });
  }

  async revoke(id: string) {
    return this.prisma.refreshToken.deleteMany({ where: { id } });
  }
}
