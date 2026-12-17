import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { UsersService } from '../users/users.service';
import type { User } from '../users/entities/user.entity';

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly users: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  validate({ sub }: JwtClaims) {
    if (!sub) {
      return null;
    }

    const id = Number(sub);

    if (!Number.isInteger(id)) {
      return null;
    }

    return this.users.findById(id);
  }
}
