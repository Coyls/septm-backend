import {
  Body,
  Controller,
  Delete,
  HttpCode,
  Patch,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { SESSION_ID_COOKIE } from 'src/common/middleware/session-id/session-id.middleware';
import { CSRF_COOKIE_NAME } from 'src/common/security/csrf';
import type { RequestWithUser } from 'src/common/types/express';
import { AUTH_COOKIES } from 'src/config/constants/auth.const';
import { UpdateNameDto } from './dto/update-name.dto';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Patch('name')
  async updateName(
    @Req() req: RequestWithUser,
    @Body() body: UpdateNameDto,
  ): Promise<{ success: boolean }> {
    await this.userService.updateName(req.user.userId, body.name);
    return { success: true };
  }

  @Throttle({ default: { ttl: 60000, limit: 3 } })
  @Delete()
  @HttpCode(204)
  async deleteAccount(
    @Req() req: RequestWithUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.userService.deleteAccount(req.user.userId);
    res.clearCookie(AUTH_COOKIES.access.name, {
      path: AUTH_COOKIES.access.path,
    });
    res.clearCookie(AUTH_COOKIES.refresh.name, {
      path: AUTH_COOKIES.refresh.path,
    });
    res.clearCookie(SESSION_ID_COOKIE, { path: '/' });
    res.clearCookie(CSRF_COOKIE_NAME, { path: '/' });
  }

  @Post('bug')
  bug() {
    throw new Error('Bug test');
  }
}
