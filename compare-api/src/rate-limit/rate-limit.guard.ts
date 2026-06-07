import { Injectable, CanActivate, ExecutionContext, ServiceUnavailableException, Inject } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { createHash } from 'crypto';
import Redis, { Redis as RedisType } from 'ioredis';  // <-- import default + type
import { RateLimitOptions, RATE_LIMIT_META } from './rate-limit.decorator';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject('REDIS') private readonly redis: RedisType,
  ) {}

 async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();

    // Resolve options: per-route override OR defaults from env
    const handlerOpts =
      this.reflector.get<RateLimitOptions | undefined>(RATE_LIMIT_META, ctx.getHandler()) ||
      this.reflector.get<RateLimitOptions | undefined>(RATE_LIMIT_META, ctx.getClass());

    const limit = handlerOpts?.limit ?? +(process.env.RATE_LIMIT || 100);
    const ttl = handlerOpts?.ttl ?? +(process.env.RATE_LIMIT_TTL || 60);
    const bucket = (handlerOpts?.bucket ?? 'default').toLowerCase();

    // Identify the caller: hash of IP (no raw IP stored)
    const ip = this.extractIp(req);
    const ipHash = createHash('sha256').update(ip).digest('hex');

    // Build a per-route key (path+method), so each endpoint has its own bucket unless you override
    const method = (req.method || 'GET').toUpperCase();
    const path = (req.route?.path || req.originalUrl || req.url || '').toLowerCase();
    const key = `rl:${bucket}:${method}:${path}:${ipHash}`;

    // Redis: atomic INCR + set TTL on first hit
    const current = await this.redis.incr(key);
    if (current === 1) {
      await this.redis.expire(key, ttl);
    }

    // Set helpful headers
    const remaining = Math.max(0, limit - current);
    resSafeSetHeader(req, 'X-RateLimit-Limit', String(limit));
    resSafeSetHeader(req, 'X-RateLimit-Remaining', String(remaining));
    // TTL left
    const ttlLeft = await this.redis.ttl(key);
    if (ttlLeft >= 0) resSafeSetHeader(req, 'X-RateLimit-Reset', String(ttlLeft));

    if (current > limit) {
      throw new ServiceUnavailableException('Too many requests. Please try again later.');
    }
    return true;
  }

  private extractIp(req: any): string {
    // behind proxy? trust the first value in x-forwarded-for
    const xff = (req.headers?.['x-forwarded-for'] as string) || '';
    const forwarded = xff.split(',').map((s) => s.trim()).filter(Boolean)[0];
    return forwarded || req.ip || req.connection?.remoteAddress || 'unknown';
  }
}

// Set header safely even if res is not present (e.g. for tests)
function resSafeSetHeader(req: any, name: string, value: string) {
  const res = req.res || req.response;
  if (res?.setHeader) res.setHeader(name, value);
}