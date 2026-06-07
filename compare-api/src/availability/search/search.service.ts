import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Search, SearchStatus, SpeedCode } from './entities/search.entity';
import { Plan } from '../../catalog/entities/plan.entity';
import { ProviderPlanCode } from '../../catalog/entities/provider-plan-code.entity';

import {
  GetSearchQueryDto,
  SortOrder,
  TvFilter,
} from './dto/get-search.query.dto';
import { AddressDto } from '../dto/address.dto';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { CreateSearchDto } from './dto/create-search.dto';
import { sortPrice } from 'src/helpers';

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Search) private readonly searchRepo: Repository<Search>,
    @InjectRepository(Plan) private readonly planRepo: Repository<Plan>,
    @InjectQueue('availability') private readonly availabilityQueue: Queue
  ) {}

  async create(dto: CreateSearchDto): Promise<Search> {
    const filters = new GetSearchQueryDto();
    filters.hasGigabitVoucher = dto.hasGigabitVoucher;
    filters.isStudent = dto.isStudent;
    const search = this.searchRepo.create({
      status: SearchStatus.CREATED,
      address: dto.address,
      availableSpeeds: [],
      filters: filters
    });
    const saved = await this.searchRepo.save(search);
    // use saved.id to be safe
    await this.availabilityQueue.add({ searchId: saved.id });
    return saved;
  }
  async putFilters(id: string, query: GetSearchQueryDto) {
    const search = await this.searchRepo.findOne({ where: { id } });
    if (!search) throw new NotFoundException('Search not found');

    search.filters = query;
    return await this.searchRepo.save(search);

  }
  async getSearchWithPlans(id: string) {
    const search = await this.searchRepo.findOne({ where: { id } });
    if (!search) throw new NotFoundException('Search not found');
    const filters = search.filters;
    const available = search.availableSpeeds ?? [];
    if (!available.length) return { ...search, plans: [] };

    const requestedCodes =
      (filters.speed?.length ? filters.speed : available).filter((c) =>
        available.includes(c as SpeedCode),
      );
    if (!requestedCodes.length) return { ...search, plans: [] };

    // Fetch matching plans for the available (and optionally requested) codes
    let plans = await this.planRepo
    .createQueryBuilder('plan')
    .innerJoinAndSelect('plan.provider', 'provider')
    .leftJoinAndSelect('plan.prices', 'prices')
    .innerJoin(ProviderPlanCode, 'ppc', 'ppc.planId = plan.id')
    .where('ppc.code IN (:...codes)', { codes: requestedCodes })
    .getMany();

    // Always include Vodafone, Cosmote, Nova
    const baseProviders = ['vodafone', 'cosmote', 'nova'];

    // If search.isHCNAvailable, include HCN too
    plans = plans.filter(
    (p) =>
        (search.isMainNetFTTH && p.technology === "FTTH" && baseProviders.includes(p.provider.key.toLowerCase())) ||
        (search.isHCNAvailable && p.provider.key.toLowerCase() === 'hcn') ||
         (search.isDEIAvailable && p.provider.key.toLowerCase() === 'dei') ||
        p.technology !== "FTTH" && baseProviders.includes(p.provider.key.toLowerCase())
    );

    let filtered = plans;

    if (filters.isStudent === false) {
        filtered = filtered.filter((p: any) => p?.isStudentOffer !== true);
    }

    // TV filter (supports boolean or object with { included: true })
    if (filters.tv === TvFilter.WITH) {
      filtered = filtered.filter(
        (p: any) => p?.tv != null && p?.tv.includesTV == true,
      );
    } else if (filters.tv === TvFilter.WITHOUT) {
      filtered = filtered.filter(
        (p: any) => p?.tv == null || p?.tv.includesTV == false,
      );
    }

    // Unlimited mobile filter (voice.mobileUnlimited === true)
    if (filters.unlimitedMobile === 'true') {
      filtered = filtered.filter((p: any) => p?.voice?.mobileUnlimited === true);
    }

    // ---------- Sorting (price only, as requested) ----------
    const orderMul =
      (filters.order ?? SortOrder.ASC).toLowerCase() === 'desc' ? -1 : 1;
    
    filtered = filtered
        .map((p) => ({ p, key: sortPrice(p, filters.hasGigabitVoucher) }))
        .sort((a, b) => {
            const ka = a.key ?? Number.POSITIVE_INFINITY;
            const kb = b.key ?? Number.POSITIVE_INFINITY;
            if (ka === kb) {
            // deterministic tie-breakers
            const pa = String(a.p.provider?.key ?? '');
            const pb = String(b.p.provider?.key ?? '');
            if (pa !== pb) return pa.localeCompare(pb) * orderMul;
            return String(a.p.planCode).localeCompare(String(b.p.planCode)) * orderMul;
            }
            return (ka - kb) * orderMul;
        })
        .map(({ p, key }) => {
            return { ...p, displayPrice: key }; // attach the computed price
        });

    return {
      ...search,
      plans: filtered,
    };
  }
}

