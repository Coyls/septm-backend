import type { Request } from 'express';

import type { AuthUser } from '../../modules/auth/types/auth-user.type';

declare module 'express' {
  interface Request {
    requestId: string;
    user?: AuthUser;
    refreshToken?: string;
  }
}

/** Use in routes protected by JwtAuthGuard or LocalAuthGuard so req.user is defined. */
export type RequestWithUser = Request & { user: AuthUser };

/** Use in routes protected by RefreshAuthGuard */
export type RequestWithUserAndRefreshToken = Request & {
  user: AuthUser;
  refreshToken: string;
};

/* import type { AuthUser } from '@/auth/types/auth-user.type';

declare global {
  namespace Express {
    type User = AuthUser;
    interface Request {
      requestId: string;
    }
  }
}

export {};
 */
