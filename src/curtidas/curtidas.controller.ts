import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { CreateCurtidaDto } from './dto/create-curtida.dto';
import { CurtidasService } from './curtidas.service';

@Controller('curtidas')
export class CurtidasController {
  constructor(private readonly curtidasService: CurtidasService) {}

  @Post()
  create(@Body() createCurtidaDto: CreateCurtidaDto) {
    return this.curtidasService.create(createCurtidaDto);
  }

  @Public()
  @Get()
  findByPost(@Query('postId') postId: string) {
    return this.curtidasService.findByPost(+postId);
  }

  @Delete(':postId')
  @HttpCode(204)
  remove(@Param('postId') postId: string) {
    return this.curtidasService.remove(+postId);
  }
}
