import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticationContext } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Barraca } from '../barracas/entities/barraca.entity';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';
import { Produto } from './entities/produto.entity';
import { apresentarUsuario } from '../common/apresentar-usuario';

@Injectable()
export class ProdutosService {
  constructor(
    @InjectRepository(Produto)
    private readonly produtoRepository: Repository<Produto>,
    @InjectRepository(Barraca)
    private readonly barracaRepository: Repository<Barraca>,
    private readonly auth: AuthenticationContext,
  ) {}

  async create(createProdutoDto: CreateProdutoDto) {
    const barraca = await this.barracaDoUsuario(createProdutoDto.barracaId);

    const produto = this.produtoRepository.create({
      nome: createProdutoDto.nome,
      preco: createProdutoDto.preco,
      unidade: createProdutoDto.unidade,
      foto: createProdutoDto.foto,
      disponivel: createProdutoDto.disponivel,
      barraca,
    });

    return this.produtoRepository.save(produto);
  }

  findAll(barracaId?: number) {
    return this.produtoRepository.find({
      where: barracaId ? { barraca: { id: barracaId } } : {},
      relations: { barraca: true },
      order: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const produto = await this.produtoRepository.findOne({
      where: { id },
      relations: { barraca: { user: true } },
    });

    if (!produto) {
      throw new NotFoundException('Produto não encontrado');
    }

    return this.apresentar(produto);
  }

  private apresentar(produto: Produto) {
    if (!produto.barraca?.user) {
      return produto;
    }

    return {
      ...produto,
      barraca: {
        ...produto.barraca,
        user: apresentarUsuario(produto.barraca.user),
      },
    };
  }

  async update(id: number, updateProdutoDto: UpdateProdutoDto) {
    const produto = await this.findOne(id);
    await this.barracaDoUsuario(produto.barraca.id);

    const dados: Partial<Produto> = {};

    if (updateProdutoDto.nome !== undefined) {
      dados.nome = updateProdutoDto.nome;
    }

    if (updateProdutoDto.preco !== undefined) {
      dados.preco = updateProdutoDto.preco;
    }

    if (updateProdutoDto.unidade !== undefined) {
      dados.unidade = updateProdutoDto.unidade;
    }

    if (updateProdutoDto.foto !== undefined) {
      dados.foto = updateProdutoDto.foto;
    }

    if (updateProdutoDto.disponivel !== undefined) {
      dados.disponivel = updateProdutoDto.disponivel;
    }

    if (Object.keys(dados).length) {
      await this.produtoRepository.update({ id }, dados);
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    const produto = await this.findOne(id);
    await this.barracaDoUsuario(produto.barraca.id);
    await this.produtoRepository.delete({ id });
  }

  private async barracaDoUsuario(barracaId: number) {
    const user = this.auth.requireUser();
    const barraca = await this.barracaRepository.findOne({
      where: { id: barracaId },
      relations: { user: true },
    });

    if (!barraca) {
      throw new NotFoundException('Barraca não encontrada');
    }

    if (barraca.user.id !== user.id) {
      throw new ForbiddenException('Você só pode alterar produtos da sua barraca');
    }

    return barraca;
  }
}
