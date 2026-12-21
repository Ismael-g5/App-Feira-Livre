import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { Repository } from 'typeorm';
import { apresentarUsuario } from '../common/apresentar-usuario';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const passwordHash = await this.passwordHasher.hash(createUserDto.password);
      const user = this.userRepository.create({
        nome: createUserDto.nome,
        email: createUserDto.email,
        passwordHash,
        ...(createUserDto.type ? { type: createUserDto.type } : {}),
        ...(createUserDto.telefone !== undefined
          ? { telefone: createUserDto.telefone }
          : {}),
        ...(createUserDto.foto !== undefined ? { foto: createUserDto.foto } : {}),
      });
      const salvo = await this.userRepository.save(user);
      return this.apresentar(salvo);
    } catch (error) {
      if (this.emailDuplicado(error)) {
        throw new ConflictException('E-mail já está cadastrado.');
      }

      throw error;
    }
  }

  async findAll() {
    const users = await this.userRepository.find({ order: { id: 'desc' } });
    return users.map((user) => this.apresentar(user));
  }

  findById(id: number) {
    return this.userRepository.findOneBy({ id });
  }

  findCredentials(email: string) {
    return this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('LOWER(user.email) = LOWER(:email)', { email })
      .getOne();
  }

  updatePasswordHash(id: number, passwordHash: string) {
    return this.userRepository.update(id, { passwordHash });
  }

  async findOne(id: number) {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return this.apresentar(user);
  }

  async atualizarFoto(id: number, file?: Express.Multer.File) {
    await this.findByIdOrFail(id);
    const foto = await this.salvarFoto(file);
    await this.userRepository.update(id, { foto });
    return this.findOne(id);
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
      dados.passwordHash = await this.passwordHasher.hash(updateUserDto.password);
    }

    if (updateUserDto.type) {
      dados.type = updateUserDto.type;
    }

    if (updateUserDto.telefone !== undefined) {
      dados.telefone = updateUserDto.telefone;
    }

    if (updateUserDto.foto !== undefined) {
      dados.foto = updateUserDto.foto;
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
    const user = await this.findByIdOrFail(id);
    return this.userRepository.remove(user);
  }

  apresentar(user: User) {
    return apresentarUsuario(user);
  }

  private async findByIdOrFail(id: number) {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  private async salvarFoto(file?: Express.Multer.File) {
    const extensoesPermitidas = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const extensao = extname(file?.originalname ?? '').toLowerCase();

    if (!file?.buffer?.length || !extensoesPermitidas.includes(extensao)) {
      throw new BadRequestException('Envie imagem jpeg, png, webp ou gif');
    }

    const pasta = join(process.cwd(), 'uploads', 'users');
    const nomeArquivo = `${randomUUID()}${extensao}`;
    await mkdir(pasta, { recursive: true });
    await writeFile(join(pasta, nomeArquivo), file.buffer);

    return `users/${nomeArquivo}`;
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
