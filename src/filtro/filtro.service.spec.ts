import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Barraca } from '../barracas/entities/barraca.entity';
import { Gallery } from '../gallery/entities/gallery.entity';
import { Post } from '../posts/entities/post.entity';
import { Produto } from '../produtos/entities/produto.entity';
import { User } from '../users/entities/user.entity';
import { FiltroService } from './filtro.service';

function consulta(itens: unknown[], total: number) {
  return {
    leftJoinAndSelect: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    take: vi.fn().mockReturnThis(),
    getManyAndCount: vi.fn().mockResolvedValue([itens, total]),
  };
}

describe('FiltroService', () => {
  const posts = { createQueryBuilder: vi.fn() };
  const produtos = { createQueryBuilder: vi.fn() };
  const barracas = { createQueryBuilder: vi.fn() };
  const usuarios = { createQueryBuilder: vi.fn() };
  const galerias = { createQueryBuilder: vi.fn() };

  let service: FiltroService;

  beforeEach(async () => {
    vi.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        FiltroService,
        { provide: getRepositoryToken(Post), useValue: posts },
        { provide: getRepositoryToken(Produto), useValue: produtos },
        { provide: getRepositoryToken(Barraca), useValue: barracas },
        { provide: getRepositoryToken(User), useValue: usuarios },
        { provide: getRepositoryToken(Gallery), useValue: galerias },
      ],
    }).compile();

    service = moduleRef.get(FiltroService);
  });

  it('busca só o tipo pedido e esconde e-mail do autor', async () => {
    const cadeia = consulta(
      [
        {
          id: 3,
          texto: 'Manga Madura na Feira Hoje',
          compartilhamentos: 0,
          midias: ['posts/manga.png'],
          user: {
            id: 1,
            nome: 'Ana da Feira',
            email: 'ana@feira.test',
            type: 'feirante',
            foto: 'users/ana.png',
          },
        },
      ],
      1,
    );
    posts.createQueryBuilder.mockReturnValue(cadeia);

    const resultado = await service.buscar({
      q: 'manga',
      tipo: 'post',
      page: 1,
      limit: 10,
    });

    expect(posts.createQueryBuilder).toHaveBeenCalledOnce();
    expect(produtos.createQueryBuilder).not.toHaveBeenCalled();
    expect(cadeia.andWhere).toHaveBeenCalledWith(
      '(post.texto ILIKE :q ESCAPE \'\\\' OR user.nome ILIKE :q ESCAPE \'\\\')',
      { q: '%manga%' },
    );
    expect(resultado).toMatchObject({
      q: 'manga',
      tipo: 'post',
      total: 1,
    });
    expect(resultado).toHaveProperty('itens');
    if ('itens' in resultado) {
      expect(resultado.itens[0]).toMatchObject({
        midias: ['/uploads/posts/manga.png'],
        user: { id: 1, nome: 'Ana da Feira', type: 'feirante' },
      });
      expect(resultado.itens[0].user).not.toHaveProperty('email');
    }
  });

  it('sem tipo devolve os grupos atuais', async () => {
    posts.createQueryBuilder.mockReturnValue(consulta([], 0));
    produtos.createQueryBuilder.mockReturnValue(consulta([], 0));
    barracas.createQueryBuilder.mockReturnValue(consulta([], 0));
    usuarios.createQueryBuilder.mockReturnValue(consulta([], 0));
    galerias.createQueryBuilder.mockReturnValue(consulta([], 0));

    const resultado = await service.buscar({ q: 'feira' });

    expect(resultado).toMatchObject({
      q: 'feira',
      page: 1,
      limit: 20,
      resultados: {
        posts: { total: 0, itens: [] },
        produtos: { total: 0, itens: [] },
        barracas: { total: 0, itens: [] },
        usuarios: { total: 0, itens: [] },
        galerias: { total: 0, itens: [] },
      },
    });
  });
});
