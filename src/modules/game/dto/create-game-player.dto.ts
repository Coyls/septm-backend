import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { Side, WonderId } from 'prisma/generated/enums';

export class CreateGamePlayerDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsEnum(WonderId)
  wonderId: WonderId;

  @IsEnum(Side)
  wonderSide: Side;
}
