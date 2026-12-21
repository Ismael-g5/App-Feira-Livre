import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthenticationContext } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from '../posts/entities/post.entity';
import { CreateComentarioDto } from './dto/create-comentario.dto';
import { Comentario } from './entities/comentario.entity';
import { apresentarUsuario } from '../common/apresentar-usuario';

@Injectable()
export class ComentariosService {
  constructor(
    @InjectRepository(Comentario)
    private readonly comentarioRepository: Repository<Comentario>,
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    private readonly auth: AuthenticationContext,
  ) {}

  async create(createComentarioDto: CreateComentarioDto) {
    const user = this.auth.requireUser();
    const post = await this.postRepository.findOneBy({
      id: createComentarioDto.postId,
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    const comentario = this.comentarioRepository.create({
      texto: createComentarioDto.texto,
      user,
      post,
    });

    return this.apresentar(await this.comentarioRepository.save(comentario));
  }

  async findByPost(postId: number) {
    const comentarios = await this.comentarioRepository.find({
      where: { post: { id: postId } },
      relations: { user: true },
      order: { id: 'asc' },
    });

    return comentarios.map((comentario) => this.apresentar(comentario));
  }

  private apresentar(comentario: Comentario) {
    return {
      ...comentario,
      user: comentario.user
        ? apresentarUsuario(comentario.user)
        : comentario.user,
    };
  }

  async remove(id: number) {
    const user = this.auth.requireUser();
    const result = await this.comentarioRepository
      .createQueryBuilder()
      .delete()
      .from(Comentario)
      .where('id = :id AND "userId" = :userId', { id, userId: user.id })
      .execute();

    if (!result.affected) {
      throw new NotFoundException('Comentário não encontrado');
    }
  }
}
