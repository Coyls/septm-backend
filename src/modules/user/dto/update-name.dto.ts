import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateNameDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;
}
