import { Module } from '@nestjs/common';
import { PasswordHasherService } from './password-hasher.service';
import { TokenHasherService } from './token-hasher.service';

@Module({
  exports: [PasswordHasherService, TokenHasherService],
  providers: [PasswordHasherService, TokenHasherService],
})
export class SecurityModule {}
