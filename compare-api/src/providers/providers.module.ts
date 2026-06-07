import { Module } from '@nestjs/common';
import { ProvidersController } from './providers.controller';
import { ProvidersService } from './providers.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlanPrice } from 'src/catalog/entities/plan-price.entity';
import { Plan } from 'src/catalog/entities/plan.entity';
import { ProviderPlanCode } from 'src/catalog/entities/provider-plan-code.entity';
import { Provider } from 'src/catalog/entities/provider.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Plan, PlanPrice, Provider, ProviderPlanCode])],
  controllers: [ProvidersController],
  providers: [ProvidersService]
})
export class ProvidersModule {}
