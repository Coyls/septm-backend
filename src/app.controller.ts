import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { csrf } from 'src/common/security/csrf';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Public()
  @Get('csrf')
  getCsrf(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return { csrfToken: csrf.generateCsrfToken(req, res) };
  }

  /*   // TODO: remove after Sentry validation
  @Public()
  @Get('debug-sentry')
  debugSentry() {
    throw new Error(
      'Sentry test error — remove this endpoint after validation',
    );
  } */
}
