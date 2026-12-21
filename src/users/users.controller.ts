import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  ForbiddenException,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import type { User } from './entities/user.entity';

const fotoDoUsuario = new ParseFilePipe({
  validators: [
    new MaxFileSizeValidator({
      maxSize: 10 * 1024 * 1024,
      message: 'A foto pode ter no máximo 10 MB',
    }),
    new FileTypeValidator({
      fileType: /^image\/(jpeg|png|webp|gif)$/,
    }),
  ],
});

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Public()
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }

  @Patch(':id/foto')
  @UseInterceptors(
    FileInterceptor('foto', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  atualizarFoto(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @UploadedFile(fotoDoUsuario) file: Express.Multer.File,
  ) {
    this.somenteEu(user.id, +id);
    return this.usersService.atualizarFoto(user.id, file);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    this.somenteEu(user.id, +id);
    return this.usersService.update(user.id, updateUserDto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    this.somenteEu(user.id, +id);
    return this.usersService.remove(user.id);
  }

  private somenteEu(usuarioId: number, id: number) {
    if (usuarioId !== id) {
      throw new ForbiddenException('Você só pode alterar a própria conta');
    }
  }
}
