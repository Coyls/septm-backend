import { Injectable } from '@nestjs/common';
import { User } from 'prisma/generated/client';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class UserRepository {
  constructor(private prisma: PrismaService) {}

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        email: email,
      },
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
}
