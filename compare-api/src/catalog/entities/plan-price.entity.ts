import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Index,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Plan } from './plan.entity';

@Entity('plan_prices')
@Unique(['planId', 'variant'])
export class PlanPrice {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  planId!: string;

  @ManyToOne(() => Plan, (p) => p.prices, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'planId' })
  plan!: Plan;

  // e.g. "standard", "withVodafoneMobileContract", "withoutVodafoneMobileContract"
  @Index()
  @Column('varchar')
  variant!: string;

  // Note: store as DECIMAL to avoid floating rounding
  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  monthly!: string | null;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  listPrice!: string | null;

  @Column('boolean', { default: false })
  voucherApplied!: boolean;

  @Column('json', { nullable: true })
  meta!: any | null; // in case we add future flags
}