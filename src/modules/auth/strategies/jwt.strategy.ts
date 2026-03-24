import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from 'src/common/types/jwt-payload.interface';
import { getEnv } from 'src/config/env.schema';
import { CookieService } from '../cookie.service';
import { AuthUser } from '../types/auth-user.type';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly cookieService: CookieService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) =>
          this.cookieService.getAccessTokenFromRequest(req) ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: getEnv(config, 'JWT_ACCESS_SECRET'),
      issuer: getEnv(config, 'JWT_ISSUER'),
      audience: getEnv(config, 'JWT_AUDIENCE'),
    });
  }

  validate(payload: JwtPayload): AuthUser {
    if (!payload?.sub) {
      throw new UnauthorizedException();
    }
    return { userId: payload.sub };
  }
}
