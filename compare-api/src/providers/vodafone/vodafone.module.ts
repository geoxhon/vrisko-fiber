import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CacheModule } from '@nestjs/cache-manager';
import { VodafoneService } from './vodafone.service';
import { VodafoneController } from './vodafone.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlanPrice } from 'src/catalog/entities/plan-price.entity';
import { Plan } from 'src/catalog/entities/plan.entity';
import { ProviderPlanCode } from 'src/catalog/entities/provider-plan-code.entity';
import { Provider } from 'src/catalog/entities/provider.entity';

@Module({
  imports: [HttpModule, CacheModule.register(),  TypeOrmModule.forFeature([Plan, PlanPrice, Provider, ProviderPlanCode])],
  providers: [VodafoneService],
  controllers: [VodafoneController],
  exports: [VodafoneService],
})
export class VodafoneModule {}