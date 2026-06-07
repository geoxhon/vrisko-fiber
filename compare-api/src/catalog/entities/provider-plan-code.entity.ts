import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Unique,
  JoinColumn,
} from 'typeorm';
import { Plan } from './plan.entity';

@Entity('provider_plan_codes')
@Unique(['planId', 'code'])
export class ProviderPlanCode {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  planId!: string;

  @ManyToOne(() => Plan, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'planId' })
  plan!: Plan;

  // raw provider program code coming from provider (e.g. "3P_FIBER_300_EON_PLUS")
  @Column('varchar')
  code!: string;
}