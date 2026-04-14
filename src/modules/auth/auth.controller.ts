import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Redirect,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { Env, getEnv } from 'src/config/env.schema';
import type {
  RequestWithUser,
  RequestWithUserAndRefreshToken,
} from '../../common/types/express';
import { AuthService } from './auth.service';
import { CookieService } from './cookie.service';
import { SignUpRequestDto } from './dto/signup.request.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { RefreshAuthGuard } from './guards/refresh-auth.guard';
import type { AuthUser } from './types/auth-user.type';

@Controller('auth')
export class AuthController {
  private readonly frontendUrl: string;

  constructor(
    private readonly authService: AuthService,
    private readonly cookieService: CookieService,
    private readonly config: ConfigService<Env>,
  ) {
    this.frontendUrl = getEnv(this.config, 'FRONTEND_URL');
  }

  @Get('me')
  me(@Req() req: RequestWithUser): { user: AuthUser } {
    return { user: req.user };
  }

  @Throttle({ default: { ttl: 60000, limit: 3 } })
  @Post('resend-verification')
  async resendVerification(@Req() req: RequestWithUser) {
    await this.authService.resendVerificationEmail(req.user.userId);
    return { success: true };
  }

  @Public()
  @Get('verify-email')
  @Redirect()
  async verifyEmail(@Query('token') token: string) {
    const success = token
      ? await this.authService.verifyEmailToken(token)
      : false;

    const url = `${this.frontendUrl}/signin?emailVerified=${success}`;
    return { url, statusCode: 302 };
  }

  @Public()
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @Post('signup')
  async signup(
    @Body() data: SignUpRequestDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token, refresh_token, userId } =
      await this.authService.signUp(data);
    this.cookieService.setAuthCookies(res, {
      access_token,
      refresh_token,
    });

    return { userId };
  }

  @Public()
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  async refresh(
    @Req() req: RequestWithUserAndRefreshToken,
    @Res({ passthrough: true }) res: Response,
  ) {
    const userId = req.user.userId;
    const refreshToken = req.refreshToken;

    const { access_token, refresh_token } = await this.authService.refresh(
      userId,
      refreshToken,
    );

    this.cookieService.setAuthCookies(res, { access_token, refresh_token });

    return { success: true };
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @Post('signin')
  async signin(
    @Req() req: RequestWithUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token, refresh_token, userId } =
      await this.authService.signIn(req.user.userId);

    this.cookieService.setAuthCookies(res, {
      access_token,
      refresh_token,
    });

    return { userId };
  }

  @Public()
  @Post('refresh/signout')
  async signout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refresh = this.cookieService.getRefreshTokenFromRequest(req);

    if (!refresh) {
      return true;
    }

    await this.authService.signOut(refresh);
    this.cookieService.clearAuthCookies(res);
    this.cookieService.clearCsrfCookies(res);

    return true;
  }
}
