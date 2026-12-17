import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AuthenticationContext } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { Repository } from 'typeorm';
import { urlPublica } from '../common/url-publica';
import type { User } from '../users/entities/user.entity';
import { CreateGalleryDto } from './dto/create-gallery.dto';
import { UpdateGalleryDto } from './dto/update-gallery.dto';
import { Gallery } from './entities/gallery.entity';

@Injectable()
export class GalleryService {
  constructor(
    @InjectRepository(Gallery)
    private readonly galleryRepository: Repository<Gallery>,
    private readonly auth: AuthenticationContext,
  ) {}

  async create(
    createGalleryDto: CreateGalleryDto,
    files: Express.Multer.File[] = [],
  ) {
    const user = this.auth.requireUser();
    const midias = await this.salvarArquivos(files);

    const gallery = this.galleryRepository.create({
      titulo: createGalleryDto.titulo,
      descricao: createGalleryDto.descricao,
      capa: midias[0],
      user,
      midias,
    });

    return this.apresentar(await this.galleryRepository.save(gallery));
  }

  async findAll() {
    const galleries = await this.galleryRepository.find({
      relations: { user: true },
      order: { id: 'desc' },
    });

    return galleries.map((gallery) => this.apresentar(gallery));
  }

  async findOne(id: number) {
    const gallery = await this.galleryRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!gallery) {
      throw new NotFoundException('Galeria não encontrada');
    }

    return this.apresentar(gallery);
  }

  async update(
    id: number,
    updateGalleryDto: UpdateGalleryDto,
    files: Express.Multer.File[] = [],
  ) {
    const user = this.auth.requireUser();
    const existente = await this.galleryRepository.findOne({
      where: { id, user: { id: user.id } },
    });

    if (!existente) {
      throw new NotFoundException('Galeria não encontrada');
    }

    const dados: Partial<Gallery> = {};

    if (updateGalleryDto.titulo !== undefined) {
      dados.titulo = updateGalleryDto.titulo;
    }

    if (updateGalleryDto.descricao !== undefined) {
      dados.descricao = updateGalleryDto.descricao;
    }

    if (files.length) {
      const midias = await this.salvarArquivos(files);
      dados.midias = midias;
      dados.capa = midias[0];
    }

    if (Object.keys(dados).length) {
      await this.galleryRepository.update({ id }, dados);
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    const user = this.auth.requireUser();
    const result = await this.galleryRepository
      .createQueryBuilder()
      .delete()
      .from(Gallery)
      .where('id = :id AND "userId" = :userId', { id, userId: user.id })
      .execute();

    if (!result.affected) {
      throw new NotFoundException('Galeria não encontrada');
    }
  }

  private apresentar(gallery: Gallery) {
    return {
      ...gallery,
      capa: gallery.capa ? urlPublica(gallery.capa) : gallery.capa,
      midias: (gallery.midias ?? []).map((caminho) => urlPublica(caminho)!),
      user: this.semSenha(gallery.user),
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
    const extensoesPermitidas = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const pasta = join(process.cwd(), 'uploads', 'galleries');
    const caminhos: string[] = [];

    for (const file of files) {
      const extensao = extname(file.originalname).toLowerCase();

      if (!file.buffer?.length || !extensoesPermitidas.includes(extensao)) {
        throw new BadRequestException('Envie imagem jpeg, png, webp ou gif');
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
      caminhos.push(`galleries/${nomeArquivo}`);
    }

    return caminhos;
  }
}
