import { Module } from '@nestjs/common';
import { FavoritoService } from './favorito.service';
import { FavoritoController } from './favorito.controller';
import { Produto } from '../produtos/entities/produto.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Favorito } from './entities/favorito.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Favorito, Produto])],
  controllers: [FavoritoController],
  providers: [FavoritoService],
})
export class FavoritoModule { }
