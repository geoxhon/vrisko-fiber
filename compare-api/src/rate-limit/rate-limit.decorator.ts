import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_META = 'rate_limit_meta';

export interface RateLimitOptions {
  /** Max requests in the window */
  limit?: number;
  /** Window in seconds */
  ttl?: number;
  /** Optional bucket name to separate counters (e.g. 'login') */
  bucket?: string;
}

export const RateLimit = (opts: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_META, opts);