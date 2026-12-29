import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export const TIPOS_FILTRO = [
  'post',
  'produto',
  'barraca',
  'usuario',
  'galeria',
] as const;

export type TipoFiltro = (typeof TIPOS_FILTRO)[number];

export class FiltroQueryDto {
  @ValidateIf((_, value) => value !== undefined && value !== '')
  @IsString()
  @MaxLength(80)
  q?: string;

  @ValidateIf((_, value) => value !== undefined && value !== '')
  @IsIn(TIPOS_FILTRO)
  tipo?: TipoFiltro;

  @ValidateIf((_, value) => value !== undefined && value !== '')
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId?: number;

  @ValidateIf((_, value) => value !== undefined && value !== '')
  @Type(() => Number)
  @IsInt()
  @Min(1)
  barracaId?: number;

  @ValidateIf((_, value) => value !== undefined && value !== '')
  @IsIn(['feirante', 'visitante'])
  userType?: 'feirante' | 'visitante';

  @ValidateIf((_, value) => value !== undefined && value !== '')
  @Transform(({ value }) => {
    if (value === true || value === 'true') {
      return true;
    }

    if (value === false || value === 'false') {
      return false;
    }

    return value;
  })
  @IsBoolean()
  disponivel?: boolean;

  @ValidateIf((_, value) => value !== undefined && value !== '')
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ValidateIf((_, value) => value !== undefined && value !== '')
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}
