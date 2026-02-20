import type { AuthUser } from '@/auth/types/auth-user.type';
import 'express';

declare module 'express' {
  interface Request {
    requestId: string;
    user?: AuthUser;
  }
}
