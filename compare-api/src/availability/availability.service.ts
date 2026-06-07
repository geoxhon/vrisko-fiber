import { Injectable } from '@nestjs/common';
import { AddressDto } from './dto/address.dto';
import { AvailabilityProduct } from './dto/availability-result.dto';
import { ProviderAdapter } from './provider-adapter.interface';
import { VodafoneService } from '../providers/vodafone/vodafone.service';

@Injectable()
export class AvailabilityService {
  private providers: ProviderAdapter[];

  constructor(
    private readonly vodafone: VodafoneService,
  ) {
    // Register providers here; add more later (e.g., Cosmote, Nova)
    this.providers = [this.vodafone];
  }

  async aggregateAvailability(address: AddressDto, providerKeys?: string[]): Promise<AvailabilityProduct[]> {
    const selected = providerKeys?.length
      ? this.providers.filter(p => providerKeys.includes(p.key))
      : this.providers;

    const results = await Promise.allSettled(selected.map(p => p.qualifyAddress(address)));
    const merged: AvailabilityProduct[] = [];

    for (const r of results) {
      if (r.status === 'fulfilled') merged.push(...r.value);
      // (optional) else log r.reason
    }

    // Sort best to worst by downstream
    return merged.sort((a, b) => b.maxDownMbps - a.maxDownMbps);
  }
}