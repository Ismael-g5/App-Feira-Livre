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
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

const arquivosDoPost = new ParseFilePipe({
  fileIsRequired: false,
  validators: [
    new MaxFileSizeValidator({
      maxSize: 10 * 1024 * 1024,
      message: 'Cada arquivo pode ter no máximo 10 MB',
    }),
    new FileTypeValidator({
      fileType: /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm))$/,
    }),
  ],
});

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @UseInterceptors(FilesInterceptor('files', 5))
  create(
    @Body() createPostDto: CreatePostDto,
    @UploadedFiles(arquivosDoPost) files: Express.Multer.File[] = [],
  ) {
    return this.postsService.create(createPostDto, files ?? []);
  }

  @Public()
  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(+id);
  }

  @Patch(':id')
  @UseInterceptors(FilesInterceptor('files', 5))
  update(
    @Param('id') id: string,
    @Body() updatePostDto: UpdatePostDto,
    @UploadedFiles(arquivosDoPost) files: Express.Multer.File[] = [],
  ) {
    return this.postsService.update(+id, updatePostDto, files ?? []);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.postsService.remove(+id);
  }
}
