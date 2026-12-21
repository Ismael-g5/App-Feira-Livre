import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Post } from '../posts/entities/post.entity';
import { ComentariosController } from './comentarios.controller';
import { ComentariosService } from './comentarios.service';
import { Comentario } from './entities/comentario.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Comentario, Post])],
  controllers: [ComentariosController],
  providers: [ComentariosService],
})
export class ComentariosModule {}
