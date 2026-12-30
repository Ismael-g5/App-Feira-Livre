import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateFavoritoDto } from './dto/create-favorito.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Favorito } from './entities/favorito.entity';
import { Repository } from 'typeorm';
import { AuthenticationContext } from '@nestjs/authentication';
import { Produto } from '../produtos/entities/produto.entity';

@Injectable()
export class FavoritoService {

  constructor(
    @InjectRepository(Favorito)
    private readonly favoritoRepository: Repository<Favorito>,

    @InjectRepository(Produto)
    private readonly produtoRepository: Repository<Produto>,
    private readonly auth: AuthenticationContext
  ) { }


  //evitar duplicação
  private duplicado(error: unknown) {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    );
  }


  async create(createFavoritoDto: CreateFavoritoDto) {
    const user = this.auth.requireUser();
    const produto = await this.produtoRepository.findOneBy({
      id: createFavoritoDto.produtoId,
    });
    if (!produto) {
      throw new NotFoundException('Produto não encontrado');
    }
    try {
      const favorito = this.favoritoRepository.create({ user, produto });
      return await this.favoritoRepository.save(favorito);
    } catch (error) {
      if (this.duplicado(error)) {
        throw new ConflictException('Você já favoritou este produto.');
      }
      throw error;
    }
  }

  // todos os favoritos de um user especifico
  async findFavoritosUser() {
    const user = this.auth.requireUser();

    return this.favoritoRepository.find({
      where: { user: { id: user.id } },
      relations: { produto: { barraca: true } },
      order: { id: 'desc' },
    });
  }


  


  async remove(produtoId: number) {
    const user = this.auth.requireUser();
    const result = await this.favoritoRepository
      .createQueryBuilder()
      .delete()
      .from(Favorito)
      .where('"produtoId" = :produtoId AND "userId" = :userId', {
        produtoId,
        userId: user.id,
      })
      .execute();
    if (!result.affected) {
      throw new NotFoundException('Produto Favorito não encontrado');
    }
  }
}
