import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const passwordHash = await bcrypt.hash(createUserDto.password, 10);
      const user = this.userRepository.create({
        nome: createUserDto.nome,
        email: createUserDto.email,
        passwordHash,
      });
      const salvo = await this.userRepository.save(user);
      const { passwordHash: _, ...semSenha } = salvo;
      return semSenha;
    } catch (error) {
      if (this.emailDuplicado(error)) {
        throw new ConflictException('E-mail já está cadastrado.');
      }

      throw error;
    }
  }

  findAll() {
    return this.userRepository.find({ order: { id: 'desc' } });
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOneBy({ id });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    await this.findOne(id);

    const dados: Partial<User> = {};

    if (updateUserDto.nome) {
      dados.nome = updateUserDto.nome;
    }

    if (updateUserDto.email) {
      dados.email = updateUserDto.email;
    }

    if (updateUserDto.password) {
      dados.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
    }

    try {
      await this.userRepository.update(id, dados);
    } catch (error) {
      if (this.emailDuplicado(error)) {
        throw new ConflictException('E-mail já está cadastrado.');
      }

      throw error;
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    return this.userRepository.remove(user);
  }

  private emailDuplicado(error: unknown) {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    );
  }
}
