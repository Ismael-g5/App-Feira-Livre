import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

vi.mock('fs/promises', () => ({
  mkdir: vi.fn().mockResolvedValue(undefined),
  writeFile: vi.fn().mockResolvedValue(undefined),
}));

describe('UsersService', () => {
  const repository = {
    findOneBy: vi.fn(),
    update: vi.fn(),
  };

  let service: UsersService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: repository },
        { provide: PasswordHasher, useValue: { hash: vi.fn() } },
      ],
    }).compile();

    service = moduleRef.get(UsersService);
  });

  it('devolve a foto com a URL pública', () => {
    const usuario = service.apresentar({
      id: 1,
      nome: 'Ana',
      email: 'ana@feira.test',
      foto: 'users/ana.png',
    } as User);

    expect(usuario.foto).toBe('/uploads/users/ana.png');
    expect(usuario).not.toHaveProperty('passwordHash');
  });

  it('recusa foto que não é imagem', async () => {
    repository.findOneBy.mockResolvedValue({ id: 1, nome: 'Ana' });

    await expect(
      service.atualizarFoto(1, {
        originalname: 'ana.pdf',
        buffer: Buffer.from('x'),
      } as Express.Multer.File),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(repository.update).not.toHaveBeenCalled();
  });
});
