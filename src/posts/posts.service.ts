import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticationContext } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { Repository } from 'typeorm';
import { urlPublica } from '../common/url-publica';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { Post } from './entities/post.entity';
import type { User } from '../users/entities/user.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    private readonly auth: AuthenticationContext,
  ) {}

  async create(createPostDto: CreatePostDto, files: Express.Multer.File[] = []) {
    const user = this.auth.requireUser();
    const midias = await this.salvarArquivos(files);

    const post = this.postRepository.create({
      texto: createPostDto.texto,
      user,
      midias,
    });

    return this.apresentar(await this.postRepository.save(post));
  }

  async findAll() {
    const posts = await this.postRepository.find({
      relations: { user: true },
      order: { id: 'desc' },
    });

    return posts.map((post) => this.apresentar(post));
  }

  async findOne(id: number) {
    const post = await this.postRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    return this.apresentar(post);
  }

  async update(
    id: number,
    updatePostDto: UpdatePostDto,
    files: Express.Multer.File[] = [],
  ) {
    const user = this.auth.requireUser();
    const existente = await this.postRepository.findOne({
      where: { id, user: { id: user.id } },
    });

    if (!existente) {
      throw new NotFoundException('Post não encontrado');
    }

    const dados: Partial<Post> = {};

    if (updatePostDto.texto !== undefined) {
      dados.texto = updatePostDto.texto;
    }

    if (files.length) {
      dados.midias = await this.salvarArquivos(files);
    }

    if (Object.keys(dados).length) {
      await this.postRepository.update({ id }, dados);
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    const user = this.auth.requireUser();
    const result = await this.postRepository
      .createQueryBuilder()
      .delete()
      .from(Post)
      .where('id = :id AND "userId" = :userId', { id, userId: user.id })
      .execute();

    if (!result.affected) {
      throw new NotFoundException('Post não encontrado');
    }
  }

  private apresentar(post: Post) {
    return {
      ...post,
      midias: (post.midias ?? []).map((caminho) => urlPublica(caminho)!),
      user: this.semSenha(post.user),
    };
  }

  private semSenha(user?: User) {
    if (!user) {
      return user;
    }

    const { passwordHash: _, ...resto } = user;
    return resto;
  }

  private async salvarArquivos(files: Express.Multer.File[]) {
    const extensoesPermitidas = [
      '.jpg',
      '.jpeg',
      '.png',
      '.webp',
      '.gif',
      '.mp4',
      '.webm',
    ];
    const pasta = join(process.cwd(), 'uploads', 'posts');
    const caminhos: string[] = [];

    for (const file of files) {
      const extensao = extname(file.originalname).toLowerCase();

      if (!file.buffer?.length || !extensoesPermitidas.includes(extensao)) {
        throw new BadRequestException(
          'Envie imagem jpeg, png, webp, gif ou vídeo mp4, webm',
        );
      }
    }

    if (!files.length) {
      return caminhos;
    }

    await mkdir(pasta, { recursive: true });

    for (const file of files) {
      const extensao = extname(file.originalname).toLowerCase();
      const nomeArquivo = `${randomUUID()}${extensao}`;
      await writeFile(join(pasta, nomeArquivo), file.buffer);
      caminhos.push(`posts/${nomeArquivo}`);
    }

    return caminhos;
  }
}
