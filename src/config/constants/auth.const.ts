export const CONSTS_AUTH = {
  cookies: {
    accessToken: {
      name: 'access_token',
      expireIn: 900,
    },
    refreshToken: {
      name: 'refresh_token',
      expireIn: 2592000,
    },
  },
  nanoidSize: 21,
} as const;
