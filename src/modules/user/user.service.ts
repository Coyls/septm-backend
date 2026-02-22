import { Injectable } from '@nestjs/common';
import { User } from 'prisma/generated/client';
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
    // TODO: implement error handling email already exist
    const user = await this.userRepository.createWithPasswordHash({
      email: emailTrim,
      ...rest,
    });
    return user.id;
  }

  findUserByEmail(email: string): Promise<User | null> {
    const emailTrim = trimEmail(email);
    return this.userRepository.findByEmail(emailTrim);
  }
}
