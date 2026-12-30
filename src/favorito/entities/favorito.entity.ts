import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Produto } from '../../produtos/entities/produto.entity';
import { User } from '../../users/entities/user.entity';

@Entity('favoritos')
@Unique('UQ_favorito_user_produto', ['user', 'produto'])
export class Favorito {

  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
  @ManyToOne(() => Produto, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'produtoId' })
  produto: Produto;
  @CreateDateColumn()
  createdAt: Date;

}
