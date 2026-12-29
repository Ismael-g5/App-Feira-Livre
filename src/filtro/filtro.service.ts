import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { apresentarUsuario } from '../common/apresentar-usuario';
import { urlPublica } from '../common/url-publica';
import { Barraca } from '../barracas/entities/barraca.entity';
import { Gallery } from '../gallery/entities/gallery.entity';
import { Post } from '../posts/entities/post.entity';
import { Produto } from '../produtos/entities/produto.entity';
import { User } from '../users/entities/user.entity';
import { FiltroQueryDto, TipoFiltro } from './dto/filtro-query.dto';

type Pagina<T> = {
  total: number;
  itens: T[];
};

@Injectable()
export class FiltroService {
  constructor(
    @InjectRepository(Post)
    private readonly posts: Repository<Post>,
    @InjectRepository(Produto)
    private readonly produtos: Repository<Produto>,
    @InjectRepository(Barraca)
    private readonly barracas: Repository<Barraca>,
    @InjectRepository(User)
    private readonly usuarios: Repository<User>,
    @InjectRepository(Gallery)
    private readonly galerias: Repository<Gallery>,
  ) {}

  async buscar(filtro: FiltroQueryDto) {
    const page = filtro.page ?? 1;
    const limit = filtro.limit ?? 20;
    const q = this.termo(filtro.q);

    if (filtro.tipo) {
      const pagina = await this.buscarTipo(filtro.tipo, filtro, q, page, limit);

      return {
        q: filtro.q?.trim() || undefined,
        tipo: filtro.tipo,
        page,
        limit,
        total: pagina.total,
        itens: pagina.itens,
      };
    }

    const [posts, produtos, barracas, usuarios, galerias] = await Promise.all([
      this.buscarPosts(filtro, q, page, limit),
      this.buscarProdutos(filtro, q, page, limit),
      this.buscarBarracas(filtro, q, page, limit),
      this.buscarUsuarios(filtro, q, page, limit),
      this.buscarGalerias(filtro, q, page, limit),
    ]);

    return {
      q: filtro.q?.trim() || undefined,
      page,
      limit,
      resultados: { posts, produtos, barracas, usuarios, galerias },
    };
  }

  private buscarTipo(
    tipo: TipoFiltro,
    filtro: FiltroQueryDto,
    q: string | undefined,
    page: number,
    limit: number,
  ) {
    if (tipo === 'post') {
      return this.buscarPosts(filtro, q, page, limit);
    }

    if (tipo === 'produto') {
      return this.buscarProdutos(filtro, q, page, limit);
    }

    if (tipo === 'barraca') {
      return this.buscarBarracas(filtro, q, page, limit);
    }

    if (tipo === 'usuario') {
      return this.buscarUsuarios(filtro, q, page, limit);
    }

    return this.buscarGalerias(filtro, q, page, limit);
  }

  private async buscarPosts(
    filtro: FiltroQueryDto,
    q: string | undefined,
    page: number,
    limit: number,
  ): Promise<Pagina<ReturnType<FiltroService['apresentarPost']>>> {
    const consulta = this.posts
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .orderBy('post.id', 'DESC');

    if (q) {
      consulta.andWhere(
        '(post.texto ILIKE :q ESCAPE \'\\\' OR user.nome ILIKE :q ESCAPE \'\\\')',
        { q },
      );
    }

    if (filtro.userId) {
      consulta.andWhere('user.id = :userId', { userId: filtro.userId });
    }

    if (filtro.userType) {
      consulta.andWhere('user.type = :userType', { userType: filtro.userType });
    }

    const [itens, total] = await this.paginar(consulta, page, limit);
    return { total, itens: itens.map((post) => this.apresentarPost(post)) };
  }

  private async buscarProdutos(
    filtro: FiltroQueryDto,
    q: string | undefined,
    page: number,
    limit: number,
  ): Promise<Pagina<ReturnType<FiltroService['apresentarProduto']>>> {
    const consulta = this.produtos
      .createQueryBuilder('produto')
      .leftJoinAndSelect('produto.barraca', 'barraca')
      .leftJoinAndSelect('barraca.user', 'user')
      .orderBy('produto.id', 'DESC');

    if (q) {
      consulta.andWhere(
        '(produto.nome ILIKE :q ESCAPE \'\\\' OR barraca.nome ILIKE :q ESCAPE \'\\\')',
        { q },
      );
    }

    if (filtro.barracaId) {
      consulta.andWhere('barraca.id = :barracaId', {
        barracaId: filtro.barracaId,
      });
    }

    if (filtro.userId) {
      consulta.andWhere('user.id = :userId', { userId: filtro.userId });
    }

    if (filtro.disponivel !== undefined) {
      consulta.andWhere('produto.disponivel = :disponivel', {
        disponivel: filtro.disponivel,
      });
    }

    const [itens, total] = await this.paginar(consulta, page, limit);
    return {
      total,
      itens: itens.map((produto) => this.apresentarProduto(produto)),
    };
  }

  private async buscarBarracas(
    filtro: FiltroQueryDto,
    q: string | undefined,
    page: number,
    limit: number,
  ): Promise<Pagina<ReturnType<FiltroService['apresentarBarraca']>>> {
    const consulta = this.barracas
      .createQueryBuilder('barraca')
      .leftJoinAndSelect('barraca.user', 'user')
      .orderBy('barraca.id', 'DESC');

    if (q) {
      consulta.andWhere(
        '(barraca.nome ILIKE :q ESCAPE \'\\\' OR barraca.descricao ILIKE :q ESCAPE \'\\\' OR barraca.local ILIKE :q ESCAPE \'\\\' OR user.nome ILIKE :q ESCAPE \'\\\')',
        { q },
      );
    }

    if (filtro.userId) {
      consulta.andWhere('user.id = :userId', { userId: filtro.userId });
    }

    if (filtro.barracaId) {
      consulta.andWhere('barraca.id = :barracaId', {
        barracaId: filtro.barracaId,
      });
    }

    if (filtro.userType) {
      consulta.andWhere('user.type = :userType', { userType: filtro.userType });
    }

    const [itens, total] = await this.paginar(consulta, page, limit);
    return {
      total,
      itens: itens.map((barraca) => this.apresentarBarraca(barraca)),
    };
  }

  private async buscarUsuarios(
    filtro: FiltroQueryDto,
    q: string | undefined,
    page: number,
    limit: number,
  ): Promise<Pagina<ReturnType<FiltroService['apresentarUsuarioPublico']>>> {
    const consulta = this.usuarios
      .createQueryBuilder('user')
      .orderBy('user.id', 'DESC');

    if (q) {
      consulta.andWhere('user.nome ILIKE :q ESCAPE \'\\\'', { q });
    }

    if (filtro.userId) {
      consulta.andWhere('user.id = :userId', { userId: filtro.userId });
    }

    if (filtro.userType) {
      consulta.andWhere('user.type = :userType', { userType: filtro.userType });
    }

    const [itens, total] = await this.paginar(consulta, page, limit);
    return {
      total,
      itens: itens.map((user) => this.apresentarUsuarioPublico(user)),
    };
  }

  private async buscarGalerias(
    filtro: FiltroQueryDto,
    q: string | undefined,
    page: number,
    limit: number,
  ): Promise<Pagina<ReturnType<FiltroService['apresentarGaleria']>>> {
    const consulta = this.galerias
      .createQueryBuilder('galeria')
      .leftJoinAndSelect('galeria.user', 'user')
      .orderBy('galeria.id', 'DESC');

    if (q) {
      consulta.andWhere(
        '(galeria.titulo ILIKE :q ESCAPE \'\\\' OR galeria.descricao ILIKE :q ESCAPE \'\\\' OR user.nome ILIKE :q ESCAPE \'\\\')',
        { q },
      );
    }

    if (filtro.userId) {
      consulta.andWhere('user.id = :userId', { userId: filtro.userId });
    }

    if (filtro.userType) {
      consulta.andWhere('user.type = :userType', { userType: filtro.userType });
    }

    const [itens, total] = await this.paginar(consulta, page, limit);
    return {
      total,
      itens: itens.map((galeria) => this.apresentarGaleria(galeria)),
    };
  }

  private paginar<T extends object>(
    consulta: SelectQueryBuilder<T>,
    page: number,
    limit: number,
  ) {
    return consulta
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
  }

  private termo(q?: string) {
    const texto = q?.trim();

    if (!texto) {
      return undefined;
    }

    return `%${texto.replace(/[%_\\]/g, '\\$&')}%`;
  }

  private apresentarPost(post: Post) {
    return {
      id: post.id,
      texto: post.texto,
      compartilhamentos: post.compartilhamentos,
      midias: (post.midias ?? []).map((caminho) => urlPublica(caminho)!),
      user: post.user ? this.apresentarUsuarioPublico(post.user) : post.user,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }

  private apresentarProduto(produto: Produto) {
    return {
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      unidade: produto.unidade,
      foto: produto.foto ? urlPublica(produto.foto) : produto.foto,
      disponivel: produto.disponivel,
      barraca: produto.barraca
        ? this.apresentarBarraca(produto.barraca)
        : produto.barraca,
      createdAt: produto.createdAt,
      updatedAt: produto.updatedAt,
    };
  }

  private apresentarBarraca(barraca: Barraca) {
    return {
      id: barraca.id,
      nome: barraca.nome,
      descricao: barraca.descricao,
      local: barraca.local,
      horario: barraca.horario,
      user: barraca.user
        ? this.apresentarUsuarioPublico(barraca.user)
        : barraca.user,
      createdAt: barraca.createdAt,
      updatedAt: barraca.updatedAt,
    };
  }

  private apresentarGaleria(gallery: Gallery) {
    return {
      id: gallery.id,
      titulo: gallery.titulo,
      descricao: gallery.descricao,
      capa: gallery.capa ? urlPublica(gallery.capa) : gallery.capa,
      midias: (gallery.midias ?? []).map((caminho) => urlPublica(caminho)!),
      user: gallery.user
        ? this.apresentarUsuarioPublico(gallery.user)
        : gallery.user,
      createdAt: gallery.createdAt,
      updatedAt: gallery.updatedAt,
    };
  }

  private apresentarUsuarioPublico(user: User) {
    const publico = apresentarUsuario(user);

    return {
      id: publico.id,
      nome: publico.nome,
      type: publico.type,
      foto: publico.foto,
    };
  }
}
