import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  Res,
  Req,
  HttpException,
} from '@nestjs/common';
import type { Response } from 'express';
import type { Request as ExpressRequest } from 'express';
import { GoogleLoginDto } from './DTO/google-login.dto.js';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './DTO/register.dto.js';
import { LoginDto } from './DTO/login.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { ForgotPasswordDto } from './DTO/forgot-password.dto.js';
import { VerifyResetCodeDto } from './DTO/verify-reset-code.dto.js';
import { ResetPasswordDto } from './DTO/reset-password.dto.js';
import { RateLimitService } from '../rate-limit/rate-limit.service.js';

const COOKIE_NAME = 'access_token';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
  maxAge: 24 * 60 * 60 * 1000,
};

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  @Post('forgot-password')
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ip = req.ip;

    if (!ip) {
      throw new HttpException('Unable to identify client IP', 503);
    }

    const [emailLimit, ipLimit] = await Promise.all([
      this.rateLimitService.checkForgotPasswordByEmail(forgotPasswordDto.email),
      this.rateLimitService.checkForgotPasswordByIp(ip),
    ]);

    const exceededLimits = [emailLimit, ipLimit].filter(
      (result) => !result.success,
    );

    if (exceededLimits.length > 0) {
      const resetTime = Math.max(
        ...exceededLimits.map((result) => result.reset),
      );

      const retryAfter = Math.max(
        1,
        Math.ceil((resetTime - Date.now()) / 1000),
      );

      response.setHeader('Retry-After', retryAfter);

      throw new HttpException(
        {
          statusCode: 429,
          message: 'Too many requests. Please try again later.',
          retryAfter,
        },
        429,
      );
    }

    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('verify-reset-code')
  async verifyResetCode(
    @Body() verifyResetCodeDto: VerifyResetCodeDto,
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ip = req.ip;

    if (!ip) {
      throw new HttpException('Unable to identify client IP', 503);
    }

    const [emailLimit, ipLimit] = await Promise.all([
      this.rateLimitService.checkVerifyCodeByEmail(verifyResetCodeDto.email),
      this.rateLimitService.checkVerifyCodeByIp(ip),
    ]);

    const exceededLimits = [emailLimit, ipLimit].filter(
      (result) => !result.success,
    );

    if (exceededLimits.length > 0) {
      const resetTime = Math.max(
        ...exceededLimits.map((result) => result.reset),
      );

      const retryAfter = Math.max(
        1,
        Math.ceil((resetTime - Date.now()) / 1000),
      );

      response.setHeader('Retry-After', retryAfter);

      throw new HttpException(
        {
          statusCode: 429,
          message: 'Too many verification attempts. Please try again later.',
          retryAfter,
        },
        429,
      );
    }

    return this.authService.verifyResetCode(verifyResetCodeDto);
  }

  @Post('reset-password')
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ip = req.ip;

    if (!ip) {
      throw new HttpException('Unable to identify client IP', 503);
    }

    const ipLimit = await this.rateLimitService.checkResetPasswordByIp(ip);

    if (!ipLimit.success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((ipLimit.reset - Date.now()) / 1000),
      );

      response.setHeader('Retry-After', retryAfter);

      throw new HttpException(
        {
          statusCode: 429,
          message: 'Too many password reset attempts. Please try again later.',
          retryAfter,
        },
        429,
      );
    }

    return this.authService.resetPassword(resetPasswordDto);
  }
  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ip = req.ip;
    if (!ip) {
      throw new HttpException('Unable to identify client IP', 503);
    }
    const [emailLimit, ipLimit] = await Promise.all([
      this.rateLimitService.checkLoginByEmail(loginDto.email),
      this.rateLimitService.checkLoginByIp(ip),
    ]);
    const exceededLimits = [emailLimit, ipLimit].filter(
      (result) => !result.success,
    );
    if (exceededLimits.length > 0) {
      const resetTime = Math.max(
        ...exceededLimits.map((result) => result.reset),
      );
      const retryAfter = Math.max(
        1,
        Math.ceil((resetTime - Date.now()) / 1000),
      );
      response.setHeader('Retry-After', retryAfter);
      throw new HttpException(
        {
          statusCode: 429,
          message: 'Too many login attempts. Please try again later.',
          retryAfter,
        },
        429,
      );
    }

    const { accessToken } = await this.authService.login(loginDto);

    response.cookie(COOKIE_NAME, accessToken, COOKIE_OPTIONS);

    return { message: 'Login successful' };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
    });

    return { message: 'Logged out successfully' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(
    @Request()
    req: {
      user: {
        userId: string;
        email: string;
        role: string;
      };
    },
  ) {
    return req.user;
  }

  @Post('google')
  async googleLogin(
    @Body() googleLoginDto: GoogleLoginDto,
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const ip = req.ip;
  
    if (!ip) {
      throw new HttpException('Unable to identify client IP', 503);
    }
  
    const ipLimit =
      await this.rateLimitService.checkGoogleLoginByIp(ip);
  
    if (!ipLimit.success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((ipLimit.reset - Date.now()) / 1000),
      );
  
      response.setHeader('Retry-After', retryAfter);
  
      throw new HttpException(
        {
          statusCode: 429,
          message: 'Too many Google login attempts. Please try again later.',
          retryAfter,
        },
        429,
      );
    }
  
    const { accessToken } = await this.authService.googleLogin(
      googleLoginDto.credential,
    );
  
    response.cookie(COOKIE_NAME, accessToken, COOKIE_OPTIONS);
  
    return { message: 'Google login successful' };
  }
  
}
