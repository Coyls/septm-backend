import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma, User } from 'prisma/generated/client';
import { trimEmail } from 'src/common/utils/email';
import { UserRepository } from './user.repository';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async createLocalUser(params: {
    email: string;
    passwordHash: string;
    name?: string;
  }) {
    const { email, name, ...rest } = params;
    const emailTrim = trimEmail(email);
    const nameTrim = name ? name.trim() : email.split('@')[0];

    try {
      const user = await this.userRepository.createWithPasswordHash({
        email: emailTrim,
        name: nameTrim,
        ...rest,
      });
      return user.id;
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'EMAIL_ALREADY_USED',
          message: 'This email is already used',
        });
      }
    }
  }

  findUserByEmail(email: string): Promise<User | null> {
    const emailTrim = trimEmail(email);
    return this.userRepository.findByEmail(emailTrim);
  }

  findUserById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  setVerificationToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    return this.userRepository.setVerificationToken(
      userId,
      tokenHash,
      expiresAt,
    );
  }

  findByVerificationToken(tokenHash: string): Promise<User | null> {
    return this.userRepository.findByVerificationToken(tokenHash);
  }

  verifyEmail(userId: string): Promise<void> {
    return this.userRepository.verifyEmail(userId);
  }

  updateName(userId: string, name: string): Promise<void> {
    return this.userRepository.updateName(userId, name.trim());
  }

  setPasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    return this.userRepository.setPasswordResetToken(
      userId,
      tokenHash,
      expiresAt,
    );
  }

  findByPasswordResetToken(tokenHash: string): Promise<User | null> {
    return this.userRepository.findByPasswordResetToken(tokenHash);
  }

  resetPassword(userId: string, passwordHash: string): Promise<void> {
    return this.userRepository.resetPassword(userId, passwordHash);
  }

  async deleteAccount(userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) return;
    return this.userRepository.deleteById(userId, user.email);
  }
}
