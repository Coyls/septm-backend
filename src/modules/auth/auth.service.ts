import { ConflictException, Injectable } from '@nestjs/common';
import 'node:crypto';
import { RegisterRequestDto } from './dto/register.request.dto';
import { RegisterResponseDto } from './dto/register.response.dto';

@Injectable()
export class AuthService {
  register({ email }: RegisterRequestDto): RegisterResponseDto {
    const isEmailAlreadyExist = email === 'test@test.com';

    if (isEmailAlreadyExist) {
      throw new ConflictException();
    }

    return {
      userId: crypto.randomUUID(),
    };
  }
}
