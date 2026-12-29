import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { FiltroQueryDto } from './dto/filtro-query.dto';
import { FiltroService } from './filtro.service';

@Public()
@Controller('filtro')
export class FiltroController {
  constructor(private readonly filtroService: FiltroService) {}

  @Get()
  buscar(@Query() query: FiltroQueryDto) {
    return this.filtroService.buscar(query);
  }
}
