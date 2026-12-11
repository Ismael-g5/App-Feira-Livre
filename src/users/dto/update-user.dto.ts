import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {}
// aqui o PartialType copia os dados do CreateDto e deixa eles opicionais no 
//update