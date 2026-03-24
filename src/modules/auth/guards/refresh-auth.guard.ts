import {
  ExecutionContext,
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

@Injectable()
export class RefreshAuthGuard extends AuthGuard('jwt-refresh') {
  handleRequest<TUser = unknown>(
    err: unknown,
    user: { userId: string; refreshToken: string } | false,
    info: unknown,
    context: ExecutionContext,
    _status?: unknown,
  ): TUser {
    void _status;

    if (err) {
      throw err;
    }

    if (!user) {
      if (info instanceof HttpException) {
        throw info;
      }
      if (info instanceof Error) {
        throw new UnauthorizedException(info.message);
      }
      if (typeof info === 'string') {
        throw new UnauthorizedException(info);
      }
      if (
        typeof info === 'object' &&
        info !== null &&
        'message' in info &&
        typeof (info as { message?: unknown }).message === 'string'
      ) {
        throw new UnauthorizedException((info as { message: string }).message);
      }

      throw new UnauthorizedException();
    }

    const req = context.switchToHttp().getRequest<Request>();
    req.refreshToken = user.refreshToken;

    return { userId: user.userId } as TUser;
  }
}
