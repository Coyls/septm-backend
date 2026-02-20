import type { Request } from 'express';

import type { AuthUser } from '../../modules/auth/types/auth-user.type';

declare module 'express' {
  interface Request {
    requestId: string;
    user?: AuthUser;
  }
}

/** Use in routes protected by JwtAuthGuard or LocalAuthGuard so req.user is defined. */
export type RequestWithUser = Request & { user: AuthUser };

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
