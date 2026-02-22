import { Injectable } from '@nestjs/common';
import crypto from 'node:crypto';

@Injectable()
export class TokenHasherService {
  hashToken(token: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(token).digest('hex');
  }
}
