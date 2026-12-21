import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

export class CreateCurtidaDto {
  @Type(() => Number)
  @IsInt()
  postId: number;
}
