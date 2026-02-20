import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CookieOptions, Request, Response } from 'express';
import { getEnv } from 'src/config/env.schema';
import { CONSTS_AUTH } from '../../config/constants/auth.const';

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

@Injectable()
export class CookieService {
  private readonly accessTokenName = CONSTS_AUTH.cookies.accessToken.name;
  private readonly refreshTokenName = CONSTS_AUTH.cookies.refreshToken.name;
  private readonly millisecondsInSecond = 1000;
  private readonly accessTokenOptions = CONSTS_AUTH.cookies.accessToken.options;
  private readonly refreshTokenOptions =
    CONSTS_AUTH.cookies.refreshToken.options;
  private readonly accessTokenCookieOptions: CookieOptions;
  private readonly refreshTokenCookieOptions: CookieOptions;
  private readonly isProduction: boolean = true;

  constructor(private readonly config: ConfigService) {
    this.isProduction = getEnv(config, 'NODE_ENV') === 'production';

    const accessTokenMaxAge =
      (getEnv(this.config, 'JWT_ACCESS_EXPIRES_IN') ??
        CONSTS_AUTH.cookies.accessToken.options.expireIn) *
      this.millisecondsInSecond;

    const refreshTokenMaxAge =
      (getEnv(this.config, 'JWT_REFRESH_EXPIRES_IN') ??
        CONSTS_AUTH.cookies.refreshToken.options.expireIn) *
      this.millisecondsInSecond;

    this.accessTokenCookieOptions = {
      secure: this.isProduction,
      httpOnly: this.accessTokenOptions.httpOnly,
      path: this.accessTokenOptions.path,
      sameSite: this.accessTokenOptions.sameSite,
      maxAge: accessTokenMaxAge,
    };

    this.refreshTokenCookieOptions = {
      secure: this.isProduction,
      httpOnly: this.refreshTokenOptions.httpOnly,
      path: this.refreshTokenOptions.path,
      sameSite: this.refreshTokenOptions.sameSite,
      maxAge: refreshTokenMaxAge,
    };
  }

  setAuthCookies(res: Response, tokens: AuthTokens): void {
    res.cookie(
      this.accessTokenName,
      tokens.access_token,
      this.accessTokenCookieOptions,
    );

    res.cookie(
      this.refreshTokenName,
      tokens.refresh_token,
      this.refreshTokenCookieOptions,
    );
  }

  clearAuthCookies(res: Response): void {
    res.clearCookie(this.accessTokenName, {
      path: this.accessTokenOptions.path,
    });
    res.clearCookie(this.refreshTokenName, {
      path: this.refreshTokenOptions.path,
    });
  }

  getAccessTokenFromRequest(req: Request): string | undefined {
    return req?.cookies?.[this.accessTokenName];
  }

  getRefreshTokenFromRequest(req: Request): string | undefined {
    return req?.cookies?.[this.refreshTokenName];
  }
}
