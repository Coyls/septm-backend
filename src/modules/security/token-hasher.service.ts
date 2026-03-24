import { Injectable } from '@nestjs/common';
import crypto from 'node:crypto';

@Injectable()
export class TokenHasherService {
  hashToken(token: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(token).digest('hex');
  }

  verifyToken(token: string, secret: string, expectedHash: string): boolean {
    const computedHash = this.hashToken(token, secret);
    return crypto.timingSafeEqual(
      Buffer.from(computedHash, 'utf8'),
      Buffer.from(expectedHash, 'utf8'),
    );
  }
}
