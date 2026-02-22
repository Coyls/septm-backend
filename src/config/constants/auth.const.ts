import { CONSTS_APP } from './app.consts';

export const AUTH_COOKIES = {
  access: {
    name: 'access_token',
    path: '/',
    httpOnly: true,
    sameSite: 'lax' as const,
  },
  refresh: {
    name: 'refresh_token',
    path: `${CONSTS_APP.apiPrefix}/auth/refresh`,
    httpOnly: true,
    sameSite: 'lax' as const,
  },
} as const;
