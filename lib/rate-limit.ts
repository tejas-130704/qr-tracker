export interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
}

const rateLimiters = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(identifier: string, options: RateLimitOptions) {
  const now = Date.now();
  const record = rateLimiters.get(identifier);

  // Initialize or reset if window passed
  if (!record || record.resetTime < now) {
    rateLimiters.set(identifier, {
      count: 1,
      resetTime: now + options.windowMs,
    });
    return {
      success: true,
      remaining: options.max - 1,
      resetTime: now + options.windowMs,
    };
  }

  // Increment and check limits
  if (record.count >= options.max) {
    return {
      success: false,
      remaining: 0,
      resetTime: record.resetTime,
      message: options.message || 'Too many requests, please try again later.',
    };
  }

  record.count += 1;
  rateLimiters.set(identifier, record);

  return {
    success: true,
    remaining: options.max - record.count,
    resetTime: record.resetTime,
  };
}
