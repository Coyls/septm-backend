import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from 'src/common/types/jwt-payload.interface';
import { getEnv } from 'src/config/env.schema';
import { AuthUser } from '../types/auth-user.type';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req) => req?.cookies?.access_token,
      ]),
      ignoreExpiration: false,
      secretOrKey: getEnv(config, 'JWT_ACCESS_SECRET'),
      issuer: getEnv(config, 'JWT_ISSUER'),
      audience: getEnv(config, 'JWT_AUDIENCE'),
    });
  }

  validate(payload: JwtPayload): AuthUser {
    return { userId: payload.sub };
  }
}
