import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

export class CreateFavoritoDto {
  @Type(() => Number)
  @IsInt()
  produtoId: number;
}