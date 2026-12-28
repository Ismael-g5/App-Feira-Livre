import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthenticationContext } from '@nestjs/authentication';
import { Post } from './entities/post.entity';
import { PostsService } from './posts.service';
import type { User } from '../users/entities/user.entity';

describe('PostsService', () => {
  const user = { id: 1, nome: 'Ana', email: 'ana@feira.test' } as User;
  const repository = {
    create: vi.fn((data: Partial<Post>) => data),
    save: vi.fn(async (post: Partial<Post>) => ({ id: 3, ...post })),
    find: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    createQueryBuilder: vi.fn(),
  };
  const auth = { requireUser: vi.fn(() => user) };

  let service: PostsService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: getRepositoryToken(Post), useValue: repository },
        { provide: AuthenticationContext, useValue: auth },
      ],
    }).compile();

    service = moduleRef.get(PostsService);
  });

  it('devolve a mídia com a URL pública', async () => {
    repository.findOne.mockResolvedValue({
      id: 3,
      texto: 'Cheguei',
      midias: ['posts/foto.png'],
      user,
    });

    const post = await service.findOne(3);

    expect(post.midias).toEqual(['/uploads/posts/foto.png']);
  });

  it('atualiza o texto do post do usuário logado', async () => {
    repository.findOne.mockResolvedValue({
      id: 3,
      texto: 'Novo',
      midias: [],
      user,
    });

    await service.update(3, { texto: 'Novo' });

    expect(repository.update).toHaveBeenCalledWith({ id: 3 }, { texto: 'Novo' });
  });

  it('responde 404 ao apagar post de outra pessoa', async () => {
    const consulta = {
      delete: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      execute: vi.fn(async () => ({ affected: 0 })),
    };
    repository.createQueryBuilder.mockReturnValue(consulta);

    await expect(service.remove(8)).rejects.toBeInstanceOf(NotFoundException);
  });
});
