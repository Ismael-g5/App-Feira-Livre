import { urlPublica } from './url-publica';
import type { User } from '../users/entities/user.entity';

export function apresentarUsuario(user: User) {
  const { passwordHash: _, ...resto } = user;

  if (!user.foto) {
    return resto;
  }

  return { ...resto, foto: urlPublica(user.foto) };
}
