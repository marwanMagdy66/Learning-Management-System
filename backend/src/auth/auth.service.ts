import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './DTO/register.dto.js';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './DTO/login.dto.js';
import * as argon2 from 'argon2';
import { EmailService } from '../email/email.service.js';
import { ForgotPasswordDto } from './DTO/forgot-password.dto.js';
import { randomInt } from 'crypto';
import { VerifyResetCodeDto } from './DTO/verify-reset-code.dto.js';
import { ResetPasswordDto } from './DTO/reset-password.dto.js';

import { InternalServerErrorException } from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class AuthService {
  private readonly googleClient = new OAuth2Client();
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return {
        message: 'If the email exists, a reset code has been sent.',
      };
    }

    const code = randomInt(100000, 999999).toString();
    const codeHash = await argon2.hash(code);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 15);
    await this.prisma.passwordReset.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        codeHash,
        expiresAt,
      },
      update: {
        codeHash,
        expiresAt,
        attempts: 0,
        verifiedAt: null,
      },
    });

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LMS Password Reset</title>
</head>

<body style="
  margin: 0;
  padding: 40px 16px;
  background-color: #f3f6fb;
  font-family: Arial, Helvetica, sans-serif;
  color: #1e293b;
">

  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center">

        <table width="100%" cellpadding="0" cellspacing="0" border="0"
          style="
            max-width: 520px;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 8px 30px rgba(15, 23, 42, 0.06);
          ">

          <!-- Header -->
          <tr>
            <td style="
              background-color: #172554;
              padding: 28px 32px;
              text-align: center;
            ">
              <h1 style="
                margin: 0;
                color: #ffffff;
                font-size: 26px;
                letter-spacing: 1px;
              ">
                LMS
              </h1>

              <p style="
                margin: 8px 0 0;
                color: #bfdbfe;
                font-size: 13px;
              ">
                Learning Management System
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 36px 32px 24px;">

              <h2 style="
                margin: 0 0 16px;
                font-size: 23px;
                color: #172554;
                text-align: center;
              ">
                Reset Your Password
              </h2>

              <p style="
                margin: 0 0 24px;
                color: #64748b;
                font-size: 15px;
                line-height: 1.7;
                text-align: center;
              ">
                We received a request to reset your password.
                Use the verification code below to continue.
              </p>

              <!-- OTP Box -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="
                    background-color: #eff6ff;
                    border: 1px dashed #93c5fd;
                    border-radius: 12px;
                    padding: 24px 12px;
                  ">
                    <p style="
                      margin: 0 0 12px;
                      color: #64748b;
                      font-size: 12px;
                      text-transform: uppercase;
                      letter-spacing: 2px;
                    ">
                      Your verification code
                    </p>

                    <h1 style="
                      margin: 0;
                      color: #2563eb;
                      font-size: 36px;
                      letter-spacing: 10px;
                      font-weight: bold;
                    ">
                      ${code}
                    </h1>
                  </td>
                </tr>
              </table>

              <p style="
                margin: 24px 0 0;
                color: #64748b;
                font-size: 14px;
                line-height: 1.7;
                text-align: center;
              ">
                This code is valid for
                <strong style="color: #172554;">10 minutes</strong>.
                Please do not share it with anyone.
              </p>

              <div style="
                margin-top: 28px;
                padding: 16px;
                background-color: #fff7ed;
                border-radius: 8px;
              ">
                <p style="
                  margin: 0;
                  color: #9a3412;
                  font-size: 13px;
                  line-height: 1.6;
                ">
                  <strong>Didn't request a password reset?</strong>
                  You can safely ignore this email. Your password will
                  remain unchanged.
                </p>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="
              padding: 22px 32px;
              background-color: #f8fafc;
              text-align: center;
              border-top: 1px solid #e2e8f0;
            ">
              <p style="
                margin: 0;
                color: #64748b;
                font-size: 12px;
                line-height: 1.7;
              ">
                This is an automated message from LMS.
                <br />
                Please do not reply to this email.
              </p>

              <p style="
                margin: 12px 0 0;
                color: #94a3b8;
                font-size: 11px;
              ">
                &copy; ${new Date().getFullYear()} LMS. All rights reserved.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

    await this.emailService.sendEmail(
      user.email,
      'LMS | Password Reset Verification Code',
      html,
    );
    return {
      message: 'If the email exists, a reset code has been sent.',
    };
  }

  async verifyResetCode(verifyResetCodeDto: VerifyResetCodeDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: verifyResetCodeDto.email.trim() },
      include: { passwordReset: true },
    });

    const reset = user?.passwordReset;
    if (!reset) {
      throw new BadRequestException('Invalid or expired reset code');
    }
    if (reset.expiresAt.getTime() < Date.now()) {
      await this.prisma.passwordReset.delete({
        where: { id: reset.id },
      });

      throw new BadRequestException('Invalid or expired reset code');
    }
    if (reset.attempts >= 5) {
      throw new BadRequestException('Too many attempts. Request a new code.');
    }

    const isCodeValid = await argon2.verify(
      reset.codeHash,
      verifyResetCodeDto.code,
    );

    if (!isCodeValid) {
      const updated = await this.prisma.passwordReset.update({
        where: { id: reset.id },
        data: { attempts: { increment: 1 } },
      });

      if (updated.attempts >= 5) {
        throw new BadRequestException('Too many attempts. Request a new code.');
      }

      throw new BadRequestException('Invalid or expired reset code');
    }
    await this.prisma.passwordReset.update({
      where: { id: reset.id },
      data: { verifiedAt: new Date() },
    });

    // Issue a short-lived token that authorizes password reset only.
    const resetToken = await this.jwtService.signAsync(
      {
        sub: user!.id,
        purpose: 'password-reset',
      },
      { expiresIn: '10m' },
    );

    return {
      message: 'Code verified successfully',
      resetToken,
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    let payload: { sub: string; purpose: string };
    try {
      payload = await this.jwtService.verifyAsync(resetPasswordDto.resetToken);
    } catch {
      throw new BadRequestException('Invalid or expired reset token');
    }
    // 2. Ensure this token is specifically for password reset
    if (payload.purpose !== 'password-reset' || !payload.sub) {
      throw new BadRequestException('Invalid reset token');
    }
    // 3. Hash the new password
    const passwordHash = await argon2.hash(resetPasswordDto.newPassword);

    // 4. Update password and consume reset record atomically
    await this.prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordReset.deleteMany({
        where: {
          userId: payload.sub,
          verifiedAt: { not: null },
          expiresAt: { gt: new Date() },
        },
      });

      // Prevent reuse or expired reset tokens
      if (consumed.count !== 1) {
        throw new BadRequestException('Invalid or expired reset token');
      }

      await tx.user.update({
        where: { id: payload.sub },
        data: { passwordHash, tokenVersion: { increment: 1 } },
      });
    });

    return {
      message: 'Password reset successfully',
    };
  }

  async register(registerDto: RegisterDto) {
    const user = await this.usersService.create(registerDto);
    return user;
  }

  //login
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (!user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }
    
    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      password,
    );
    
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion,
    });
    return {
      accessToken,
    };
  }

  async googleLogin(credential: string) {
    const clientId = process.env.CLIENT_ID;

    if (!clientId) {
      throw new InternalServerErrorException('Google OAuth is not configured');
    }

    let payload;

    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });

      payload = ticket.getPayload();
    } catch {
      throw new UnauthorizedException('Invalid Google credential');
    }

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      throw new UnauthorizedException('Google account email is not verified');
    }

    const googleId = payload.sub;
    const email = payload.email.toLowerCase();

    // 1. Check whether this Google account is already linked.
    let user = await this.prisma.user.findUnique({
      where: { googleId },
    });

    // 2. If not linked, check whether the email already exists.
    if (!user) {
      user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (user) {
        // Prevent linking an email to a different Google account.
        if (user.googleId && user.googleId !== googleId) {
          throw new UnauthorizedException(
            'This email is linked to another Google account',
          );
        }

        // Link the existing account to Google.
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { googleId },
        });
      } else {
        // 3. Create a new student account.
        try {
          user = await this.prisma.user.create({
            data: {
              name: payload.name?.trim() || email.split('@')[0],
              email,
              googleId,
              role: 'STUDENT',
            },
          });
        } catch (error) {
          // Handle concurrent account creation.
          const existingUser = await this.prisma.user.findFirst({
            where: {
              OR: [{ googleId }, { email }],
            },
          });

          if (!existingUser) {
            throw error;
          }

          if (existingUser.googleId && existingUser.googleId !== googleId) {
            throw new UnauthorizedException(
              'This email is linked to another Google account',
            );
          }

          user = existingUser.googleId
            ? existingUser
            : await this.prisma.user.update({
                where: { id: existingUser.id },
                data: { googleId },
              });
        }
      }
    }

    // 4. Issue the same JWT used by normal login.
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion,
    });

    return { accessToken };
  }
}
