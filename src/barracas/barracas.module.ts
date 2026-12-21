import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarracasController } from './barracas.controller';
import { BarracasService } from './barracas.service';
import { Barraca } from './entities/barraca.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Barraca])],
  controllers: [BarracasController],
  providers: [BarracasService],
})
export class BarracasModule {}
