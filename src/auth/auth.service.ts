import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async login(email: string, password: string) {
    const found = await this.users.findCredentials(email);
    const hash = found?.passwordHash;
    const senhaScrypt = await this.passwordHasher.verify(password, hash);
    const senhaBcrypt =
      !senhaScrypt && hash?.startsWith('$2')
        ? await bcrypt.compare(password, hash)
        : false;

    if ((!senhaScrypt && !senhaBcrypt) || !found || !hash) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    if (this.passwordHasher.needsRehash(hash)) {
      await this.users.updatePasswordHash(
        found.id,
        await this.passwordHasher.hash(password),
      );
    }

    const emitido = await this.tokens.issue(String(found.id), {
      method: 'password',
    });
    return { ...emitido, user: this.users.apresentar(found) };
  }

  me(id: number) {
    return this.users.findOne(id);
  }
}
