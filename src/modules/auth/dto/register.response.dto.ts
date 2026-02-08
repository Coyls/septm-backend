import { IsUUID } from 'class-validator';

export class RegisterResponseDto {
  @IsUUID()
  userId: string;
}
