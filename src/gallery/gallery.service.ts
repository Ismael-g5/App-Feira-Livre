import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { CreateGalleryDto } from './dto/create-gallery.dto';
import { UpdateGalleryDto } from './dto/update-gallery.dto';
import { Gallery } from './entities/gallery.entity';

@Injectable()
export class GalleryService {
  constructor(
    @InjectRepository(Gallery)
    private readonly galleryRepository: Repository<Gallery>,
    private readonly usersService: UsersService,
  ) { }

  async create(
    createGalleryDto: CreateGalleryDto,
    files: Express.Multer.File[] = [],
  ) {
    const user = await this.usersService.findOne(createGalleryDto.userId);
    const midias = await this.salvarArquivos(files);

    const gallery = this.galleryRepository.create({
      titulo: createGalleryDto.titulo,
      descricao: createGalleryDto.descricao,
      capa: midias[0],
      user,
      midias,
    });

    return this.galleryRepository.save(gallery);
  }

  findAll() {
    return this.galleryRepository.find({
      relations: { user: true },
      order: { id: 'desc' },
    });
  }

  findOne(id: number) {
    const gallery = this.galleryRepository.findOne({
      where: { id },
      relations: { user: true },
    })

    if (!gallery) {
      throw new NotFoundException('Galeria não encontrada');
    }

    return gallery;
  }

  update(id: number, updateGalleryDto: UpdateGalleryDto) {
    return { id, updateGalleryDto };
  }

  remove(id: number) {
    return { id };

  }

  private async salvarArquivos(files: Express.Multer.File[]) {
    const extensoesPermitidas = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const pasta = join(process.cwd(), 'uploads', 'galleries');
    const caminhos: string[] = [];

    for (const file of files) {
      const extensao = extname(file.originalname).toLowerCase();

      if (!file.buffer?.length || !extensoesPermitidas.includes(extensao)) {
        throw new BadRequestException(
          'Envie imagem jpeg, png, webp ou gif',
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
      caminhos.push(`galleries/${nomeArquivo}`);
    }

    return caminhos;
  }
}
