import { Injectable } from '@nestjs/common';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { createHash } from 'node:crypto';
@Injectable()
export class RateLimitService {
  private readonly redis: Redis;

  private readonly loginEmailLimiter: Ratelimit;
  private readonly loginIpLimiter: Ratelimit;

  private readonly forgotEmailLimiter: Ratelimit;
  private readonly forgotIpLimiter: Ratelimit;

  private readonly verifyEmailLimiter: Ratelimit;
  private readonly verifyIpLimiter: Ratelimit;

  private readonly resetIpLimiter: Ratelimit;
  private readonly googleLoginIpLimiter: Ratelimit;
  constructor() {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) {
      throw new Error('Upstash Redis environment variables are missing');
    }

    this.redis = new Redis({ url, token });
    this.loginEmailLimiter = this.createLimiter(5, '15 m', 'login-email');
    this.loginIpLimiter = this.createLimiter(20, '15 m', 'login-ip');

    this.forgotEmailLimiter = this.createLimiter(3, '15 m', 'forgot-email');
    this.forgotIpLimiter = this.createLimiter(5, '15 m', 'forgot-ip');

    this.verifyEmailLimiter = this.createLimiter(5, '1 m', 'verify-email');
    this.verifyIpLimiter = this.createLimiter(5, '1 m', 'verify-ip');

    this.resetIpLimiter = this.createLimiter(5, '15 m', 'reset-ip');

    this.googleLoginIpLimiter = this.createLimiter(
      10,
      '15 m',
      'google-login-ip',
    );
  }

  private createLimiter(requests: number, duration: string, prefix: string) {
    return new Ratelimit({
      redis: this.redis,
      limiter: Ratelimit.slidingWindow(requests, duration as '15 m'),
      prefix: `lms:${prefix}`,
    });
  }

  private hashEmail(email: string): string {
    return createHash('sha256')
      .update(email.trim().toLowerCase())
      .digest('hex');
  }

  checkLoginByEmail(email: string) {
    return this.loginEmailLimiter.limit(this.hashEmail(email));
  }
  checkLoginByIp(ip: string) {
    return this.loginIpLimiter.limit(ip);
  }

  checkForgotPasswordByEmail(email: string) {
    return this.forgotEmailLimiter.limit(this.hashEmail(email));
  }

  checkForgotPasswordByIp(ip: string) {
    return this.forgotIpLimiter.limit(ip);
  }

  checkVerifyCodeByEmail(email: string) {
    return this.verifyEmailLimiter.limit(this.hashEmail(email));
  }

  checkVerifyCodeByIp(ip: string) {
    return this.verifyIpLimiter.limit(ip);
  }

  checkResetPasswordByIp(ip: string) {
    return this.resetIpLimiter.limit(ip);
  }

  checkGoogleLoginByIp(ip: string) {
    return this.googleLoginIpLimiter.limit(ip);
  }
}
