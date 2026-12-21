import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class CreateProdutoDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(120)
  nome: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  preco: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(['kg', 'un', 'maco'])
  unidade?: 'kg' | 'un' | 'maco';

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(255)
  foto?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  disponivel?: boolean;

  @Type(() => Number)
  @IsInt()
  barracaId: number;
}
