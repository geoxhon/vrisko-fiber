import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS',
      useFactory: () =>
        new Redis({
          host: process.env.REDIS_HOST || 'redis',
          port: +(process.env.REDIS_PORT || 6379),
          password: process.env.REDIS_PASSWORD || undefined,
          db: +(process.env.REDIS_DB || 0),
          // optional: enable auto pipeline if you like
        }),
    },
  ],
  exports: ['REDIS'],
})
export class RedisModule {}