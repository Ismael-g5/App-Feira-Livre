import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticationContext } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from '../posts/entities/post.entity';
import { CreateCurtidaDto } from './dto/create-curtida.dto';
import { Curtida } from './entities/curtida.entity';
import { apresentarUsuario } from '../common/apresentar-usuario';

@Injectable()
export class CurtidasService {
  constructor(
    @InjectRepository(Curtida)
    private readonly curtidaRepository: Repository<Curtida>,
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    private readonly auth: AuthenticationContext,
  ) {}

  async create(createCurtidaDto: CreateCurtidaDto) {
    const user = this.auth.requireUser();
    const post = await this.postRepository.findOneBy({
      id: createCurtidaDto.postId,
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    try {
      const curtida = this.curtidaRepository.create({ user, post });
      return this.apresentar(await this.curtidaRepository.save(curtida));
    } catch (error) {
      if (this.duplicado(error)) {
        throw new ConflictException('Você já curtiu este post.');
      }

      throw error;
    }
  }

  async findByPost(postId: number) {
    const curtidas = await this.curtidaRepository.find({
      where: { post: { id: postId } },
      relations: { user: true },
      order: { id: 'desc' },
    });

    return curtidas.map((curtida) => this.apresentar(curtida));
  }

  private apresentar(curtida: Curtida) {
    return {
      ...curtida,
      user: curtida.user ? apresentarUsuario(curtida.user) : curtida.user,
    };
  }

  async remove(postId: number) {
    const user = this.auth.requireUser();
    const result = await this.curtidaRepository
      .createQueryBuilder()
      .delete()
      .from(Curtida)
      .where('"postId" = :postId AND "userId" = :userId', {
        postId,
        userId: user.id,
      })
      .execute();

    if (!result.affected) {
      throw new NotFoundException('Curtida não encontrada');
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
