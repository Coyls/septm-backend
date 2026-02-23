import { Controller, Post } from '@nestjs/common';

@Controller('user')
export class UserController {
  @Post('bug')
  bug() {
    throw new Error('Bug test');
  }
}
