import type { NextFunction, Request, Response } from 'express';
import { generateId } from 'src/common/utils/ids';
import { ENV_DEFAULTS } from 'src/config/env.defaults';

export const SESSION_ID_COOKIE = 'sid';

export function sessionIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const cookies = req.cookies as Record<string, string | undefined> | undefined;
  const existing = cookies?.[SESSION_ID_COOKIE];

  if (existing) return next();

  const sid = generateId();
  res.cookie(SESSION_ID_COOKIE, sid, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge:
      Number(process.env.CRCF_EXPIRES_IN ?? ENV_DEFAULTS.CRCF_EXPIRES_IN) *
      1000,
  });

  next();
}
