import { Injectable } from '@nestjs/common';
import { User } from 'prisma/generated/client';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class UserRepository {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        email: email,
      },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async createWithPasswordHash({
    email,
    passwordHash,
    name,
  }: {
    email: string;
    passwordHash: string;
    name?: string;
  }) {
    return this.prisma.user.create({
      data: {
        name: name,
        email: email,
        passwordHash: passwordHash,
      },
      select: {
        id: true,
      },
    });
  }

  async setVerificationToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: {
          emailVerificationToken: tokenHash,
          emailVerificationTokenExpiresAt: expiresAt,
        },
      })
      .then(() => undefined);
  }

  async findByVerificationToken(tokenHash: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        emailVerificationToken: tokenHash,
        emailVerificationTokenExpiresAt: { gt: new Date() },
      },
    });
  }

  async verifyEmail(userId: string): Promise<void> {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: {
          emailVerified: new Date(),
          emailVerificationToken: null,
          emailVerificationTokenExpiresAt: null,
        },
      })
      .then(() => undefined);
  }

  async updateName(userId: string, name: string): Promise<void> {
    return this.prisma.user
      .update({ where: { id: userId }, data: { name } })
      .then(() => undefined);
  }

  async setPasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: {
          passwordResetToken: tokenHash,
          passwordResetTokenExpiresAt: expiresAt,
        },
      })
      .then(() => undefined);
  }

  async findByPasswordResetToken(tokenHash: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        passwordResetToken: tokenHash,
        passwordResetTokenExpiresAt: { gt: new Date() },
      },
    });
  }

  async resetPassword(userId: string, passwordHash: string): Promise<void> {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: {
          passwordHash,
          passwordResetToken: null,
          passwordResetTokenExpiresAt: null,
        },
      })
      .then(() => undefined);
  }

  async deleteById(userId: string, email: string): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.player.updateMany({
        where: { userId },
        data: { userId: null, unknownEmail: email },
      }),
      this.prisma.user.delete({ where: { id: userId } }),
    ]);
  }
}
