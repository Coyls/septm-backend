import { Controller, Get, Query, Req } from '@nestjs/common';
import type { RequestWithUser } from 'src/common/types/express';
import { Public } from '../../common/decorators/public.decorator';
import { StatisticQueryDto } from './dto/statistic-query.dto';
import { StatisticService } from './statistic.service';

@Controller('statistic')
export class StatisticController {
  constructor(private readonly statisticService: StatisticService) {}

  @Public()
  @Get('global')
  getGlobalStats(@Query() query: StatisticQueryDto) {
    return this.statisticService.getGlobalStats(query);
  }

  @Get('me')
  getMyStats(@Req() req: RequestWithUser, @Query() query: StatisticQueryDto) {
    return this.statisticService.getMyStats(req.user.userId, query);
  }
}
