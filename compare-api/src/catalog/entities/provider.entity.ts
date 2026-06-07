import { Column, Entity, OneToMany, PrimaryGeneratedColumn, Index } from 'typeorm';
import { Plan } from './plan.entity';

@Entity('providers')
export class Provider {
  @PrimaryGeneratedColumn() id: number;

  @Index({ unique: true })
  @Column({ length: 64 })
  key: string; // 'vodafone'

  @Column({ length: 128 })
  name: string;

  @OneToMany(() => Plan, p => p.provider) plans: Plan[];
}