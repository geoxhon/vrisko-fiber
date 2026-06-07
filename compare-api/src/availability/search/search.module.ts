import { Module } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Search } from './entities/search.entity';
import { AvailabilityModule } from '../availability.module';
import { BullModule } from '@nestjs/bull';
import { Plan } from 'src/catalog/entities/plan.entity';
import { PlanPrice } from 'src/catalog/entities/plan-price.entity';
import { Provider } from 'src/catalog/entities/provider.entity';
import { ProviderPlanCode } from 'src/catalog/entities/provider-plan-code.entity';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { RateLimitGuard } from 'src/rate-limit/rate-limit.guard';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [RedisModule, BullModule.registerQueue({ name: 'availability' }), TypeOrmModule.forFeature([Search, Plan, PlanPrice, Provider, ProviderPlanCode])],
  controllers: [SearchController],
  providers: [SearchService,
    {
      provide: APP_GUARD,
      useFactory: (reflector: Reflector, redis: any) => new RateLimitGuard(reflector, redis),
      inject: [Reflector, 'REDIS'],
    },
  ]
})
export class SearchModule {}
