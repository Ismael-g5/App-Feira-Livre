import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthenticationContext } from '@nestjs/authentication';
import { Gallery } from './entities/gallery.entity';
import { GalleryService } from './gallery.service';
import type { User } from '../users/entities/user.entity';

describe('GalleryService', () => {
  const user = { id: 1, nome: 'Ana', email: 'ana@feira.test' } as User;
  const repository = {
    create: vi.fn((data: Partial<Gallery>) => data),
    save: vi.fn(async (gallery: Partial<Gallery>) => ({ id: 4, ...gallery })),
    find: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    createQueryBuilder: vi.fn(),
  };
  const auth = { requireUser: vi.fn(() => user) };

  let service: GalleryService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        GalleryService,
        { provide: getRepositoryToken(Gallery), useValue: repository },
        { provide: AuthenticationContext, useValue: auth },
      ],
    }).compile();

    service = moduleRef.get(GalleryService);
  });

  it('devolve a capa e as mídias com a URL pública', async () => {
    repository.findOne.mockResolvedValue({
      id: 1,
      titulo: 'Barraca',
      capa: 'galleries/foto.png',
      midias: ['galleries/foto.png'],
      user,
    });

    const gallery = await service.findOne(1);

    expect(gallery.capa).toBe('/uploads/galleries/foto.png');
    expect(gallery.midias).toEqual(['/uploads/galleries/foto.png']);
  });

  it('responde 404 quando a galeria não existe', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne(9)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('atualiza só a galeria do usuário logado', async () => {
    repository.findOne.mockResolvedValue({
      id: 1,
      titulo: 'Nova',
      midias: [],
      user,
    });

    await service.update(1, { titulo: 'Nova' });

    expect(repository.update).toHaveBeenCalledWith({ id: 1 }, { titulo: 'Nova' });
  });

  it('não altera galeria de outra pessoa', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.update(2, { titulo: 'X' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('apaga a galeria do dono', async () => {
    const consulta = {
      delete: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      execute: vi.fn(async () => ({ affected: 1 })),
    };
    repository.createQueryBuilder.mockReturnValue(consulta);

    await service.remove(1);

    expect(consulta.where).toHaveBeenCalledWith(
      'id = :id AND "userId" = :userId',
      { id: 1, userId: 1 },
    );
  });
});
