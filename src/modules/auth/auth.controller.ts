import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import type { RequestWithUser } from '../../common/types/express';
import { AuthService } from './auth.service';
import { CookieService } from './cookie.service';
import { SignUpRequestDto } from './dto/signup.request.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import type { AuthUser } from './types/auth-user.type';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookieService: CookieService,
  ) {}

  // @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: RequestWithUser): { user: AuthUser } {
    return { user: req.user };
  }

  @Public()
  @Post('signup')
  async signup(
    @Body() data: SignUpRequestDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token, refresh_token } = await this.authService.signUp(data);
    this.cookieService.setAuthCookies(res, {
      access_token,
      refresh_token,
    });

    return true;
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('signin')
  async signin(
    @Req() req: RequestWithUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token, refresh_token } = await this.authService.signIn(
      req.user.userId,
    );

    this.cookieService.setAuthCookies(res, {
      access_token,
      refresh_token,
    });

    return true;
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
