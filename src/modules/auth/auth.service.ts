import { Injectable } from '@nestjs/common';
import 'node:crypto';
import { RegisterResponseDto } from './dto/register.response.dto';

@Injectable()
export class AuthService {
  register(): RegisterResponseDto {
    return {
      userId: crypto.randomUUID(),
    };
  }
}
