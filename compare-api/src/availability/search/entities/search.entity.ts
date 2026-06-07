import { AddressDto } from 'src/availability/dto/address.dto';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { GetSearchQueryDto } from '../dto/get-search.query.dto';

/** DB values match what you asked for */
export enum SearchStatus {
  CREATED = 'Created',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
}

/** Keep this in sync with your AddressDto. */
export type SearchAddress = {
  // adjust fields to match your AddressDto exactly
  provinceName?: string;
  cityName?: string;            // or municipalityName if that’s your DTO
  postcode?: string;
  streetName?: string;
  streetNr?: string;
  streetNrSuffix?: string;
}; 

export type SpeedCode =
  | 'ADSL'
  | 'FTTH_1000'
  | 'FTTH_500'
  | 'FTTH_300'
  | 'FTTH_200'
  | 'FTTH_100'
    'FTTH_3000'
    'VDSL_50'
    'VDSL_100'
    'VDSL_200';

@Entity('searches')
export class Search {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'enum', enum: SearchStatus, default: SearchStatus.CREATED })
  status: SearchStatus;

  // Store the full AddressDto payload exactly as sent/used by your API
  @Column({ type: 'json' })
  address: AddressDto;

  // Array of speed codes (kept as JSON for portability)
  @Column({ type: 'json', nullable: true })
  availableSpeeds: SpeedCode[];

  @Column({ type: 'json', nullable: true })
  filters: GetSearchQueryDto;

  @Column({ default: false })
  isMainNetFTTH: boolean;

  @Column({ default: false })
  isHCNAvailable: boolean;

  @Column({ default: false })
  isDEIAvailable: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}