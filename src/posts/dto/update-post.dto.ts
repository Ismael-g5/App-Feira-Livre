import { IsNotEmpty, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';

export class UpdatePostDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(1255)
  texto?: string;
}
