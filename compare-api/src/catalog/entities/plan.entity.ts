import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Provider } from './provider.entity';
import { PlanPrice } from './plan-price.entity';
import { ProviderPlanCode } from './provider-plan-code.entity';

@Entity('plans')
@Index(['providerId', 'planCode'], { unique: true })
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('varchar')
  planCode!: string;

  @Column('varchar')
  displayName!: string;

  @Column('varchar', { nullable: true })
  technology!: string | null; // e.g. FTTH, VDSL

  @Column('int', { nullable: true })
  downMbps!: number | null;

  @Column('int', { nullable: true })
  upMbps!: number | null;

  @Column('varchar', { nullable: true })
  bundleType!: string | null; // e.g. "Internet+TV"

  // free-form JSON details you already keep in the catalogs
  @Column('json', { nullable: true })
  tv!: any | null;

  @Column('json', { nullable: true })
  voice!: any | null;

  @Column('json', { nullable: true })
  perks!: any | null;

  @Column('json', { nullable: true })
  fees!: any | null;

  @Column('int', { nullable: true })
  contractMonths!: number | null;

  @Column('varchar', { nullable: true })
  currency!: string | null;

  @Column('json', { nullable: true })
  raw!: any | null;

  // relations
  @Column('uuid')
  providerId!: number;

  @ManyToOne(() => Provider, (p) => p.plans, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'providerId' })
  provider!: Provider;

  @OneToMany(() => PlanPrice, (pp) => pp.plan)
  prices!: PlanPrice[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => ProviderPlanCode, (ppc) => ppc.plan, { cascade: true })
  providerPlanCodes: ProviderPlanCode[];

  @Column({ default: false })
  isStudentOffer: boolean;
}