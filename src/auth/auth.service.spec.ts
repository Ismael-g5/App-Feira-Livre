import { UnauthorizedException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import type { UsersService } from '../users/users.service';
import type { TokenService } from '@nestjs/authentication';

describe('AuthService.login', () => {
  const hasher = new PasswordHasher({ logN: 10 });
  const users = {
    findCredentials: vi.fn(),
    findOne: vi.fn(),
    updatePasswordHash: vi.fn(),
    apresentar: vi.fn((user: { passwordHash?: string }) => {
      const { passwordHash: _, ...resto } = user;
      return resto;
    }),
  };
  const tokens = {
    issue: vi.fn(async () => ({ accessToken: 'token-teste', expiresIn: 86400 })),
  };
  const service = new AuthService(
    users as unknown as UsersService,
    hasher,
    tokens as unknown as TokenService,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('recusa e-mail desconhecido e senha errada com a mesma resposta', async () => {
    users.findCredentials.mockResolvedValue(null);

    await expect(service.login('ninguem@feira.test', 'senha123')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    const hash = await hasher.hash('senha123');
    users.findCredentials.mockResolvedValue({
      id: 1,
      nome: 'Ana',
      email: 'ana@feira.test',
      passwordHash: hash,
    });

    await expect(service.login('ana@feira.test', 'errada')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(tokens.issue).not.toHaveBeenCalled();
  });

  it('entra e devolve o usuário sem o hash', async () => {
    const hash = await hasher.hash('senha123');
    users.findCredentials.mockResolvedValue({
      id: 1,
      nome: 'Ana',
      email: 'ana@feira.test',
      passwordHash: hash,
    });

    const sessao = await service.login('ana@feira.test', 'senha123');

    expect(sessao.accessToken).toBe('token-teste');
    expect(sessao.user).toEqual({
      id: 1,
      nome: 'Ana',
      email: 'ana@feira.test',
    });
    expect(users.updatePasswordHash).not.toHaveBeenCalled();
  });

  it('devolve o usuário logado sem o hash', async () => {
    users.findOne.mockResolvedValue({
      id: 1,
      nome: 'Ana',
      email: 'ana@feira.test',
    });

    await expect(service.me(1)).resolves.toEqual({
      id: 1,
      nome: 'Ana',
      email: 'ana@feira.test',
    });
  });

  it('aceita senha antiga em bcrypt e grava o hash novo', async () => {
    const hash = await bcrypt.hash('senha123', 4);
    users.findCredentials.mockResolvedValue({
      id: 2,
      nome: 'João',
      email: 'joao@feira.test',
      passwordHash: hash,
    });

    await service.login('joao@feira.test', 'senha123');

    expect(users.updatePasswordHash).toHaveBeenCalledWith(
      2,
      expect.stringMatching(/^\$scrypt\$/),
    );
    expect(tokens.issue).toHaveBeenCalledWith('2', { method: 'password' });
  });
});
