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
    const { email, ...rest } = params;
    const emailTrim = trimEmail(email);

    try {
      const user = await this.userRepository.createWithPasswordHash({
        email: emailTrim,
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
}
