import { PartialType } from '@nestjs/mapped-types';
import { CreateBarracaDto } from './create-barraca.dto';

export class UpdateBarracaDto extends PartialType(CreateBarracaDto) {}
