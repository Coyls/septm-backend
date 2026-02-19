import { Injectable } from '@nestjs/common';
import type { Options } from 'argon2';
import * as argon2 from 'argon2';

@Injectable()
export class PasswordHasherService {
  private readonly options: Options & { raw?: false } = {
    type: argon2.argon2id,
    memoryCost: 19456, // ~19 MiB
    timeCost: 2,
    parallelism: 1,
  };

  async hashPassword(plain: string): Promise<string> {
    return await argon2.hash(plain, this.options);
  }

  verifyPassword(hash: string, plain: string): Promise<boolean> {
    return argon2.verify(hash, plain);
  }
}
