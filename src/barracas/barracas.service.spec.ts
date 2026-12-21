import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthenticationContext } from '@nestjs/authentication';
import { BarracasService } from './barracas.service';
import { Barraca } from './entities/barraca.entity';

describe('BarracasService.create', () => {
  const user = { id: 1, nome: 'Ana' };
  const repository = {
    create: vi.fn((data: Partial<Barraca>) => data),
    save: vi.fn(),
  };

  let service: BarracasService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        BarracasService,
        { provide: getRepositoryToken(Barraca), useValue: repository },
        { provide: AuthenticationContext, useValue: { requireUser: () => user } },
      ],
    }).compile();

    service = moduleRef.get(BarracasService);
  });

  it('grava a barraca do usuário logado', async () => {
    repository.save.mockResolvedValue({ id: 3, nome: 'Barraca da Ana', user });

    const salva = await service.create({ nome: 'Barraca da Ana' });

    expect(repository.create).toHaveBeenCalledWith({
      nome: 'Barraca da Ana',
      user,
    });
    expect(salva.id).toBe(3);
  });

  it('recusa uma segunda barraca do mesmo usuário', async () => {
    repository.save.mockRejectedValue({ code: '23505' });

    await expect(service.create({ nome: 'Outra' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
