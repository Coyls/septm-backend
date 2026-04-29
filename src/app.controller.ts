import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { csrf } from 'src/common/security/csrf';

@Controller()
export class AppController {
  @Public()
  @Get('csrf')
  getCsrf(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return { csrfToken: csrf.generateCsrfToken(req, res) };
  }
}
