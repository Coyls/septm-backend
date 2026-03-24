import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ExtensionId } from 'prisma/generated/enums';
import { CreateGamePlayerDto } from './create-game-player.dto';

export class CreateGameDto {
  @IsString()
  @IsNotEmpty()
  createdByUserId: string;

  @IsArray()
  @IsEnum(ExtensionId, { each: true })
  extensionIds: ExtensionId[];

  @IsArray()
  @ArrayMinSize(3)
  @ValidateNested({ each: true })
  @Type(() => CreateGamePlayerDto)
  players: CreateGamePlayerDto[];
}
