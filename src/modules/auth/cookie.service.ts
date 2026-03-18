import { Inject, Injectable } from '@nestjs/common';
import type { CookieOptions, Request, Response } from 'express';
import { SESSION_ID_COOKIE } from 'src/common/middleware/session-id/session-id.middleware';
import { CSRF_COOKIE_NAME } from 'src/common/security/csrf';
import { AUTH_COOKIES } from 'src/config/constants/auth.const';
import { ACCESS_COOKIE_OPTIONS, REFRESH_COOKIE_OPTIONS } from './auth.tokens';

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

@Injectable()
export class CookieService {
  constructor(
    @Inject(ACCESS_COOKIE_OPTIONS)
    private readonly accessOptions: CookieOptions,
    @Inject(REFRESH_COOKIE_OPTIONS)
    private readonly refreshOptions: CookieOptions,
  ) {}

  setAuthCookies(res: Response, tokens: AuthTokens): void {
    res.cookie(
      AUTH_COOKIES.access.name,
      tokens.access_token,
      this.accessOptions,
    );
    res.cookie(
      AUTH_COOKIES.refresh.name,
      tokens.refresh_token,
      this.refreshOptions,
    );
  }

  clearAuthCookies(res: Response): void {
    res.clearCookie(AUTH_COOKIES.access.name, {
      path: AUTH_COOKIES.access.path,
    });
    res.clearCookie(AUTH_COOKIES.refresh.name, {
      path: AUTH_COOKIES.refresh.path,
    });
  }

  clearCsrfCookies(res: Response): void {
    res.clearCookie(SESSION_ID_COOKIE, { path: '/' });
    res.clearCookie(CSRF_COOKIE_NAME, { path: '/' });
  }

  getAccessTokenFromRequest(req: Request): string | undefined {
    return req?.cookies?.[AUTH_COOKIES.access.name];
  }

  getRefreshTokenFromRequest(req: Request): string | undefined {
    return req?.cookies?.[AUTH_COOKIES.refresh.name];
  }
}
