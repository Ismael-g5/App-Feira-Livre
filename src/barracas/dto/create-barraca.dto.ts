import { IsNotEmpty, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';

export class CreateBarracaDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(120)
  nome: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(2000)
  descricao?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(80)
  local?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(80)
  horario?: string;
}
