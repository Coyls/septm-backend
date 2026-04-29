import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { EmailService } from '../email/email.service';
import { PasswordHasherService } from '../security/password-hasher.service';
import { TokenHasherService } from '../security/token-hasher.service';
import { UserService } from '../user/user.service';
import { AuthService } from './auth.service';
import { CookieService } from './cookie.service';
import { RefreshTokenRepository } from './refresh-token.repository';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: {} },
        { provide: PasswordHasherService, useValue: {} },
        { provide: JwtService, useValue: {} },
        {
          provide: ConfigService,
          useValue: { getOrThrow: jest.fn().mockReturnValue('test') },
        },
        { provide: RefreshTokenRepository, useValue: {} },
        { provide: TokenHasherService, useValue: {} },
        { provide: CookieService, useValue: {} },
        { provide: EmailService, useValue: {} },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
