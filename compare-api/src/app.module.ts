import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CacheModule } from '@nestjs/cache-manager';
import { AvailabilityModule } from './availability/availability.module';
import { VodafoneModule } from './providers/vodafone/vodafone.module';
import { NovaModule } from './providers/nova/nova.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SearchModule } from './availability/search/search.module';
import { BullModule } from '@nestjs/bull';
import { HcnModule } from './providers/hcn/hcn.module';
import { DeiModule } from './providers/dei/dei.module';
import { ProvidersModule } from './providers/providers.module';
import { RedisModule } from './redis/redis.module';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { RateLimitGuard } from './rate-limit/rate-limit.guard';

@Module({
  imports: [
    // Axios with sensible defaults
    HttpModule.register({
      timeout: 15000,
      maxRedirects: 0,
      headers: {
        accept: 'application/json, text/plain, */*',
        // No cookies needed (explicitly empty)
        Cookie: '',
      },
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'mysql',
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        username: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME,
        autoLoadEntities: true,
        synchronize: process.env.NODE_ENV !== 'production',
      }),
    }),
    CacheModule.register({
      ttl: 60 * 60 * 24, // 1 day default
      max: 1000,
    }),
    BullModule.forRoot({
      redis: { host: process.env.REDIS_HOST || 'redis', port: Number(process.env.REDIS_PORT || 6379) },
    }),
    VodafoneModule,
    SearchModule,
    AvailabilityModule,
    NovaModule,
    HcnModule,
    DeiModule,
    ProvidersModule,
    RedisModule,
  ]
})
export class AppModule {}
