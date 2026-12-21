import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { BarracasService } from './barracas.service';
import { CreateBarracaDto } from './dto/create-barraca.dto';
import { UpdateBarracaDto } from './dto/update-barraca.dto';

@Controller('barracas')
export class BarracasController {
  constructor(private readonly barracasService: BarracasService) {}

  @Post()
  create(@Body() createBarracaDto: CreateBarracaDto) {
    return this.barracasService.create(createBarracaDto);
  }

  @Public()
  @Get()
  findAll() {
    return this.barracasService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.barracasService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBarracaDto: UpdateBarracaDto) {
    return this.barracasService.update(+id, updateBarracaDto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.barracasService.remove(+id);
  }
}
