import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticationContext } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBarracaDto } from './dto/create-barraca.dto';
import { UpdateBarracaDto } from './dto/update-barraca.dto';
import { Barraca } from './entities/barraca.entity';
import { apresentarUsuario } from '../common/apresentar-usuario';

@Injectable()
export class BarracasService {
  constructor(
    @InjectRepository(Barraca)
    private readonly barracaRepository: Repository<Barraca>,
    private readonly auth: AuthenticationContext,
  ) {}

  async create(createBarracaDto: CreateBarracaDto) {
    const user = this.auth.requireUser();

    try {
      const barraca = this.barracaRepository.create({
        ...createBarracaDto,
        user,
      });
      return this.apresentar(await this.barracaRepository.save(barraca));
    } catch (error) {
      if (this.duplicado(error)) {
        throw new ConflictException('Você já tem uma barraca cadastrada.');
      }

      throw error;
    }
  }

  async findAll() {
    const barracas = await this.barracaRepository.find({
      relations: { user: true },
      order: { id: 'desc' },
    });

    return barracas.map((barraca) => this.apresentar(barraca));
  }

  async findOne(id: number) {
    const barraca = await this.barracaRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!barraca) {
      throw new NotFoundException('Barraca não encontrada');
    }

    return this.apresentar(barraca);
  }

  private apresentar(barraca: Barraca) {
    return {
      ...barraca,
      user: barraca.user ? apresentarUsuario(barraca.user) : barraca.user,
    };
  }

  async update(id: number, updateBarracaDto: UpdateBarracaDto) {
    const user = this.auth.requireUser();
    const existente = await this.barracaRepository.findOne({
      where: { id, user: { id: user.id } },
    });

    if (!existente) {
      throw new NotFoundException('Barraca não encontrada');
    }

    const dados: Partial<Barraca> = {};

    if (updateBarracaDto.nome !== undefined) {
      dados.nome = updateBarracaDto.nome;
    }

    if (updateBarracaDto.descricao !== undefined) {
      dados.descricao = updateBarracaDto.descricao;
    }

    if (updateBarracaDto.local !== undefined) {
      dados.local = updateBarracaDto.local;
    }

    if (updateBarracaDto.horario !== undefined) {
      dados.horario = updateBarracaDto.horario;
    }

    if (Object.keys(dados).length) {
      await this.barracaRepository.update({ id }, dados);
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    const user = this.auth.requireUser();
    const result = await this.barracaRepository
      .createQueryBuilder()
      .delete()
      .from(Barraca)
      .where('id = :id AND "userId" = :userId', { id, userId: user.id })
      .execute();

    if (!result.affected) {
      throw new NotFoundException('Barraca não encontrada');
    }
  }

  private duplicado(error: unknown) {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    );
  }
}
