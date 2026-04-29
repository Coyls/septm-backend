import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { CookieOptions } from 'express';
import { AUTH_COOKIES } from 'src/config/constants/auth.const';
import { getEnv } from 'src/config/env.schema';
import { PrismaService } from 'src/prisma.service';
import { EmailModule } from '../email/email.module';
import { SecurityModule } from '../security/security.module';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ACCESS_COOKIE_OPTIONS, REFRESH_COOKIE_OPTIONS } from './auth.tokens';
import { CookieService } from './cookie.service';
import { RefreshTokenRepository } from './refresh-token.repository';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { RefreshTokenStrategy } from './strategies/refresh-token.strategy';

@Module({
  imports: [
    UserModule,
    PassportModule,
    SecurityModule,
    EmailModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: getEnv(config, 'JWT_ACCESS_SECRET'),
        signOptions: {
          algorithm: 'HS256',
          expiresIn: getEnv(config, 'JWT_ACCESS_EXPIRES_IN'),
          issuer: getEnv(config, 'JWT_ISSUER'),
          audience: getEnv(config, 'JWT_AUDIENCE'),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    PrismaService,
    AuthService,
    CookieService,
    LocalStrategy,
    JwtStrategy,
    RefreshTokenStrategy,
    RefreshTokenRepository,
    {
      provide: ACCESS_COOKIE_OPTIONS,
      inject: [ConfigService],
      useFactory: (config: ConfigService): CookieOptions => {
        const isProd = getEnv(config, 'NODE_ENV') === 'production';

        const seconds = getEnv(config, 'JWT_ACCESS_EXPIRES_IN');
        const maxAge = seconds * 1000;

        return {
          secure: isProd,
          httpOnly: AUTH_COOKIES.access.httpOnly,
          sameSite: AUTH_COOKIES.access.sameSite,
          path: AUTH_COOKIES.access.path,
          maxAge,
        };
      },
    },
    {
      provide: REFRESH_COOKIE_OPTIONS,
      inject: [ConfigService],
      useFactory: (config: ConfigService): CookieOptions => {
        const isProd = getEnv(config, 'NODE_ENV') === 'production';

        const seconds = getEnv(config, 'JWT_REFRESH_EXPIRES_IN');
        const maxAge = seconds * 1000;

        return {
          secure: isProd,
          httpOnly: AUTH_COOKIES.refresh.httpOnly,
          sameSite: AUTH_COOKIES.refresh.sameSite,
          path: AUTH_COOKIES.refresh.path,
          maxAge,
        };
      },
    },
  ],
})
export class AuthModule {}
