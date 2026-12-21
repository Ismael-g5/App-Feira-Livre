import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  nome: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  password: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(['feirante', 'visitante'])
  type?: 'feirante' | 'visitante';

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(20)
  telefone?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(255)
  foto?: string;
}
