import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { ProvidersService } from './providers.service';

@Controller('providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Get(':providerKey/plans')
  async getProviderPlans(@Param('providerKey') providerKey: string) {
    const plans = await this.providersService.getPlansByProviderKey(providerKey.toLowerCase());
    if (!plans || !plans.length) {
      throw new NotFoundException(`No plans found for provider: ${providerKey}`);
    }
    return plans;
  }
}