import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { PointTypeId } from 'prisma/generated/enums';

class UpsertPlayerPointDto {
  @IsEnum(PointTypeId)
  pointTypeId: PointTypeId;

  @IsInt()
  points: number;
}

class UpsertGameScorePlayerDto {
  @IsString()
  @IsNotEmpty()
  playerId: string;

  @IsInt()
  @Min(0)
  coins: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpsertPlayerPointDto)
  points: UpsertPlayerPointDto[];
}

export class UpsertGameScoreDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UpsertGameScorePlayerDto)
  players: UpsertGameScorePlayerDto[];
}
