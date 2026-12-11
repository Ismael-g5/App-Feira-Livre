import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { Post } from './entities/post.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    private readonly usersService: UsersService,
  ) {}

  async create(createPostDto: CreatePostDto, files: Express.Multer.File[] = []) {
    const user = await this.usersService.findOne(createPostDto.userId);
    const midias = await this.salvarArquivos(files);

    const post = this.postRepository.create({
      texto: createPostDto.texto,
      user,
      midias,
    });

    return this.postRepository.save(post);
  }

  findAll() {
    return this.postRepository.find({
      relations: { user: true },
      order: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const post = await this.postRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    return post;
  }

  update(id: number, updatePostDto: UpdatePostDto) {
    return { id, updatePostDto };
  }

  remove(id: number) {
    return { id };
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
