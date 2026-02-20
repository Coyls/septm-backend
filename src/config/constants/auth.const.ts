import { CONSTS_APP } from './app.consts';

export const CONSTS_AUTH = {
  cookies: {
    accessToken: {
      name: 'access_token',
      options: {
        httpOnly: true,
        expireIn: 900,
        path: '/',
        sameSite: 'lax',
      },
    },
    refreshToken: {
      name: 'refresh_token',
      options: {
        httpOnly: true,
        expireIn: 2592000,
        path: `${CONSTS_APP.apiPrefix}/auth/refresh`,
        sameSite: 'lax',
      },
    },
  },
  nanoidSize: 21,
} as const;
