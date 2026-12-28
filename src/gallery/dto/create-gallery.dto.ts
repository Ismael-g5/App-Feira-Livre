import { IsNotEmpty, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';

export class CreateGalleryDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(120)
  titulo: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(2000)
  descricao?: string;
}
