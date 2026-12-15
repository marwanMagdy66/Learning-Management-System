import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  Res,
} from '@nestjs/common';
// import { ThrottlerGuard, Throttle } from '@nestjs/throttler';
import type { Response } from 'express';

import { AuthService } from './auth.service.js';
import { RegisterDto } from './DTO/register.dto.js';
import { LoginDto } from './DTO/login.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { ForgotPasswordDto } from './DTO/forgot-password.dto.js';
import { VerifyResetCodeDto } from './DTO/verify-reset-code.dto.js';
import { ResetPasswordDto } from './DTO/reset-password.dto.js';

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
  constructor(private readonly authService: AuthService) {}

  @Post('forgot-password')
  // @UseGuards(ThrottlerGuard)
  // @Throttle({ default: { limit: 3, ttl: 15 * 60 * 1000 } })
  forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('verify-reset-code')
  // @UseGuards(ThrottlerGuard)
  // @Throttle({ default: { limit: 5, ttl: 60 * 1000 } })
  verifyResetCode(@Body() verifyResetCodeDto: VerifyResetCodeDto) {
    return this.authService.verifyResetCode(verifyResetCodeDto);
  }

  @Post('reset-password')
  // @UseGuards(ThrottlerGuard)
  // @Throttle({ default: { limit: 5, ttl: 60 * 1000 } })
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }
  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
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
}
