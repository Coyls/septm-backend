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
import { AuthService } from './auth.service';
import { SignUpRequestDto } from './dto/signup.request.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: Request) {
    return { user: req.user };
  }

  @Post('signup')
  async signup(
    @Body() data: SignUpRequestDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token, refresh_token } = await this.authService.signUp(data);
    this.authService.setAuthCookies(res, {
      access_token,
      refresh_token,
    });

    return true;
  }

  @UseGuards(LocalAuthGuard)
  @Post('signin')
  async signin(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    console.log('req:', req.user);
    if (!req.user.userId) {
      throw new Error();
    }

    const { access_token, refresh_token } = await this.authService.signIn(
      req.user.userId,
    );
    this.authService.setAuthCookies(res, {
      access_token,
      refresh_token,
    });

    return true;
  }

  @UseGuards(LocalAuthGuard)
  @Post('logout')
  async logout(@Req() req) {
    return req.logout();
  }
}
