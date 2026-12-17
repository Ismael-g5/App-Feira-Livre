import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 1255 })
  texto: string;

  @Column({ default: 0 })
  compartilhamentos: number;

  @Column({ type: 'json', nullable: true })
  midias?: string[];

  @ManyToOne(() => User, { onDelete: 'CASCADE' }) //forma correta de usar o foreIgn
  @JoinColumn({ name: 'userId' })
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}