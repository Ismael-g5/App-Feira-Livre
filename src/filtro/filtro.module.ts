import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Barraca } from '../barracas/entities/barraca.entity';
import { Gallery } from '../gallery/entities/gallery.entity';
import { Post } from '../posts/entities/post.entity';
import { Produto } from '../produtos/entities/produto.entity';
import { User } from '../users/entities/user.entity';
import { FiltroController } from './filtro.controller';
import { FiltroService } from './filtro.service';

@Module({
  imports: [TypeOrmModule.forFeature([Post, Produto, Barraca, User, Gallery])],
  controllers: [FiltroController],
  providers: [FiltroService],
})
export class FiltroModule {}
