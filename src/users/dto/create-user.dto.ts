import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
//No Dto eu preciso descrever o corpo da requisição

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
}