import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Barraca } from '../../barracas/entities/barraca.entity';

@Entity('produtos')
export class Produto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  nome: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string | null) => (value == null ? value : Number(value)),
    },
  })
  preco: number;

  @Column({ length: 10, default: 'un' })
  unidade: 'kg' | 'un' | 'maco';

  @Column({ length: 255, nullable: true })
  foto?: string;

  @Column({ default: true })
  disponivel: boolean;

  @ManyToOne(() => Barraca, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'barracaId' })
  barraca: Barraca;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
