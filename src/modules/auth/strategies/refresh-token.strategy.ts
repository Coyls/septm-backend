import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from 'src/common/types/jwt-payload.interface';
import { getEnv } from 'src/config/env.schema';
import { AuthService } from '../auth.service';
import { CookieService } from '../cookie.service';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    config: ConfigService,
    private authService: AuthService,
    private readonly cookieService: CookieService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) =>
          this.cookieService.getRefreshTokenFromRequest(req) ?? null,
      ]),
      passReqToCallback: true,
      ignoreExpiration: false,
      secretOrKey: getEnv(config, 'JWT_REFRESH_SECRET'),
      issuer: getEnv(config, 'JWT_ISSUER'),
      audience: getEnv(config, 'JWT_AUDIENCE'),
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    const refreshToken = this.cookieService.getRefreshTokenFromRequest(req);

    if (!refreshToken) {
      throw new UnauthorizedException('Missing refresh token');
    }

    await this.authService.validateRefreshToken(refreshToken);

    return {
      userId: payload.sub,
      refreshToken,
    };
  }
}
