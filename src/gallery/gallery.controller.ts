import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { FilesInterceptor } from '@nestjs/platform-express';
import { GalleryService } from './gallery.service';
import { CreateGalleryDto } from './dto/create-gallery.dto';
import { UpdateGalleryDto } from './dto/update-gallery.dto';

const arquivosDaGaleria = new ParseFilePipe({
  fileIsRequired: false,
  validators: [
    new MaxFileSizeValidator({
      maxSize: 10 * 1024 * 1024,
      message: 'Cada arquivo pode ter no máximo 10 MB',
    }),
    new FileTypeValidator({
      fileType: /^image\/(jpeg|png|webp|gif)$/,
    }),
  ],
});

@Controller('gallery')
export class GalleryController {
  constructor(private readonly galleryService: GalleryService) {}

  @Post()
  @UseInterceptors(FilesInterceptor('files', 10))
  create(
    @Body() createGalleryDto: CreateGalleryDto,
    @UploadedFiles(arquivosDaGaleria) files: Express.Multer.File[] = [],
  ) {
    return this.galleryService.create(createGalleryDto, files ?? []);
  }

  @Public()
  @Get()
  findAll() {
    return this.galleryService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.galleryService.findOne(+id);
  }

  @Patch(':id')
  @UseInterceptors(FilesInterceptor('files', 10))
  update(
    @Param('id') id: string,
    @Body() updateGalleryDto: UpdateGalleryDto,
    @UploadedFiles(arquivosDaGaleria) files: Express.Multer.File[] = [],
  ) {
    return this.galleryService.update(+id, updateGalleryDto, files ?? []);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.galleryService.remove(+id);
  }
}
