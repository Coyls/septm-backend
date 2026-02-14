import 'express';

import type { JwtPayload } from './jwt-payload.interface';

declare module 'express' {
  interface Request {
    requestId: string;
    user?: JwtPayload;
  }
}
