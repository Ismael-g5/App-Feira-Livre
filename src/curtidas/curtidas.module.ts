import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Post } from '../posts/entities/post.entity';
import { CurtidasController } from './curtidas.controller';
import { CurtidasService } from './curtidas.service';
import { Curtida } from './entities/curtida.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Curtida, Post])],
  controllers: [CurtidasController],
  providers: [CurtidasService],
})
export class CurtidasModule {}
