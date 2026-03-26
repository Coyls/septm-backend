import { IsDateString, IsOptional } from 'class-validator';

export class StatisticQueryDto {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}
