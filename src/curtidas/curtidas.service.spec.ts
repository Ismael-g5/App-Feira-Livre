import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthenticationContext } from '@nestjs/authentication';
import { Post } from '../posts/entities/post.entity';
import { CurtidasService } from './curtidas.service';
import { Curtida } from './entities/curtida.entity';

describe('CurtidasService.create', () => {
  const user = { id: 1 };
  const post = { id: 8 };
  const curtidas = {
    create: vi.fn((data: Partial<Curtida>) => data),
    save: vi.fn(),
  };
  const posts = {
    findOneBy: vi.fn(),
  };

  let service: CurtidasService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        CurtidasService,
        { provide: getRepositoryToken(Curtida), useValue: curtidas },
        { provide: getRepositoryToken(Post), useValue: posts },
        { provide: AuthenticationContext, useValue: { requireUser: () => user } },
      ],
    }).compile();

    service = moduleRef.get(CurtidasService);
  });

  it('recusa curtida de post inexistente', async () => {
    posts.findOneBy.mockResolvedValue(null);

    await expect(service.create({ postId: 8 })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(curtidas.save).not.toHaveBeenCalled();
  });

  it('recusa a segunda curtida do mesmo usuário no mesmo post', async () => {
    posts.findOneBy.mockResolvedValue(post);
    curtidas.save.mockRejectedValue({ code: '23505' });

    await expect(service.create({ postId: 8 })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
