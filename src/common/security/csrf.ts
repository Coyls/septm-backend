import { doubleCsrf } from 'csrf-csrf';
import { ENV_DEFAULTS } from 'src/config/env.defaults';
import { SESSION_ID_COOKIE } from '../middleware/session-id/session-id.middleware';

function isProd() {
  return process.env.NODE_ENV === 'production';
}

export const CSRF_COOKIE_NAME = 'csrf';

export const csrf = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET ?? 'dev-only-change-me',
  getSessionIdentifier: (req) => {
    const cookies = req.cookies as
      | Record<string, string | undefined>
      | undefined;
    return cookies?.[SESSION_ID_COOKIE] ?? 'missing-sid';
  },
  cookieName: CSRF_COOKIE_NAME,
  cookieOptions: {
    httpOnly: true,
    sameSite: isProd() ? 'strict' : 'lax',
    secure: isProd(),
    path: '/',
    maxAge:
      Number(process.env.CRCF_EXPIRES_IN ?? ENV_DEFAULTS.CRCF_EXPIRES_IN) *
      1000,
  },
  size: 64,
  ignoredMethods: ['GET', 'HEAD', 'OPTIONS'],
  getCsrfTokenFromRequest: (req) => {
    const headerValue = req.headers['x-csrf-token'];
    if (typeof headerValue === 'string') return headerValue;
    if (Array.isArray(headerValue)) return headerValue[0];
    return undefined;
  },
});
