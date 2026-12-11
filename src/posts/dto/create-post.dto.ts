import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreatePostDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(1255)
  texto: string;

  @Type(() => Number)
  @IsInt()
  userId: number;
}
