import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Barraca } from '../barracas/entities/barraca.entity';
import { Produto } from './entities/produto.entity';
import { ProdutosController } from './produtos.controller';
import { ProdutosService } from './produtos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Produto, Barraca])],
  controllers: [ProdutosController],
  providers: [ProdutosService],
})
export class ProdutosModule {}
