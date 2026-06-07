import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from '../catalog/entities/plan.entity';
import { Provider } from '../catalog/entities/provider.entity';
// ⬇️ adjust this path to your actual helpers.ts location
import { sortPrice } from '../helpers'; // e.g. '../../shared/helpers' or '../../availability/search/helpers'

@Injectable()
export class ProvidersService {
  constructor(
    @InjectRepository(Plan) private readonly planRepo: Repository<Plan>,
    @InjectRepository(Provider) private readonly providerRepo: Repository<Provider>,
  ) {}

  async getPlansByProviderKey(providerKey: string) {
    const provider = await this.providerRepo.findOne({
      where: { key: providerKey.toLowerCase() },
    });
    if (!provider) return [];

    const plans = await this.planRepo.find({
      where: { provider: { id: provider.id } },
      relations: ['provider', 'prices', 'providerPlanCodes'],
      order: { displayName: 'ASC' },
    });

    // Attach displayPrice (transient field) using your sortPrice helper
    return plans.map((p) => {
      const displayPrice = sortPrice(p, true);
      // return a plain object so we don’t mutate the entity instance
      return { ...p, displayPrice };
    });
  }
}