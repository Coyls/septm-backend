import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import crypto from 'node:crypto';
import { generateId } from 'src/common/utils/ids';
import { getEnv } from 'src/config/env.schema';
import { EmailService } from '../email/email.service';
import { PasswordHasherService } from '../security/password-hasher.service';
import { TokenHasherService } from '../security/token-hasher.service';
import { UserService } from '../user/user.service';
import { SignUpRequestDto } from './dto/signup.request.dto';
import { RefreshTokenRepository } from './refresh-token.repository';
import {
  AccessTokenPayload,
  RefreshTokenPayload,
} from './types/tokens-payload.type';

@Injectable()
export class AuthService {
  private accessTtlSeconds: number;
  private refreshTokenHashSecret: string;
  private jwtRefreshSecret: string;
  private refreshTtlSeconds: number;
  private emailVerificationSecret: string;
  private emailVerificationTtlSeconds: number;
  private passwordResetSecret: string;
  private passwordResetTtlSeconds: number;

  constructor(
    private userService: UserService,
    private passwordHasher: PasswordHasherService,
    private jwtService: JwtService,
    private config: ConfigService,
    private refreshTokenRepository: RefreshTokenRepository,
    private tokenHasherService: TokenHasherService,
    private emailService: EmailService,
  ) {
    this.accessTtlSeconds = getEnv(this.config, 'JWT_ACCESS_EXPIRES_IN');
    this.refreshTokenHashSecret = getEnv(
      this.config,
      'REFRESH_TOKEN_HASH_SECRET',
    );
    this.jwtRefreshSecret = getEnv(this.config, 'JWT_REFRESH_SECRET');
    this.refreshTtlSeconds = getEnv(config, 'JWT_REFRESH_EXPIRES_IN');
    this.emailVerificationSecret = getEnv(
      this.config,
      'EMAIL_VERIFICATION_SECRET',
    );
    this.emailVerificationTtlSeconds = getEnv(
      this.config,
      'EMAIL_VERIFICATION_EXPIRES_IN',
    );
    this.passwordResetSecret = getEnv(this.config, 'PASSWORD_RESET_SECRET');
    this.passwordResetTtlSeconds = getEnv(
      this.config,
      'PASSWORD_RESET_EXPIRES_IN',
    );
  }

  async signUp({ email, password, name }: SignUpRequestDto) {
    const passwordHash = await this.passwordHasher.hashPassword(password);
    const userId = await this.userService.createLocalUser({
      email,
      passwordHash,
      name,
    });

    if (userId === undefined) {
      throw new InternalServerErrorException();
    }

    await this.sendVerificationEmail(userId, email);

    return this.signIn(userId);
  }

  async getUserProfile(
    userId: string,
  ): Promise<{ emailVerified: boolean; name: string | null }> {
    const user = await this.userService.findUserById(userId);
    return {
      emailVerified: !!user?.emailVerified,
      name: user?.name ?? null,
    };
  }

  async verifyEmailToken(rawToken: string): Promise<boolean> {
    const tokenHash = this.tokenHasherService.hashToken(
      rawToken,
      this.emailVerificationSecret,
    );

    const user = await this.userService.findByVerificationToken(tokenHash);

    if (!user) {
      return false;
    }

    await this.userService.verifyEmail(user.id);
    return true;
  }

  async resendVerificationEmail(userId: string): Promise<void> {
    const user = await this.userService.findUserById(userId);

    if (!user || user.emailVerified) {
      return;
    }

    await this.sendVerificationEmail(user.id, user.email);
  }

  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.userService.findUserByEmail(email);

    if (!user || !user.passwordHash) {
      return; // Silent — prevents email enumeration
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.tokenHasherService.hashToken(
      rawToken,
      this.passwordResetSecret,
    );
    const expiresAt = new Date(
      Date.now() + this.passwordResetTtlSeconds * 1000,
    );

    await this.userService.setPasswordResetToken(user.id, tokenHash, expiresAt);
    await this.emailService.sendPasswordReset(user.email, rawToken);
  }

  async resetPassword(rawToken: string, newPassword: string): Promise<boolean> {
    const tokenHash = this.tokenHasherService.hashToken(
      rawToken,
      this.passwordResetSecret,
    );

    const user = await this.userService.findByPasswordResetToken(tokenHash);

    if (!user) {
      return false;
    }

    const passwordHash = await this.passwordHasher.hashPassword(newPassword);
    await this.userService.resetPassword(user.id, passwordHash);
    return true;
  }

  private async sendVerificationEmail(
    userId: string,
    email: string,
  ): Promise<void> {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.tokenHasherService.hashToken(
      rawToken,
      this.emailVerificationSecret,
    );
    const expiresAt = new Date(
      Date.now() + this.emailVerificationTtlSeconds * 1000,
    );

    await this.userService.setVerificationToken(userId, tokenHash, expiresAt);
    await this.emailService.sendEmailVerification(email, rawToken);
  }

  async validateUser(
    email: string,
    inputPassword: string,
  ): Promise<string | null> {
    const user = await this.userService.findUserByEmail(email);

    if (!user?.passwordHash) return null;

    const ok = await this.passwordHasher.verifyPassword(
      user.passwordHash,
      inputPassword,
    );

    if (ok) {
      return user.id;
    }

    return null;
  }

  async signIn(userId: string): Promise<{
    userId: string;
    access_token: string;
    refresh_token: string;
  }> {
    const sid = generateId();

    const accessToken = await this.signAccessToken(userId);
    const refreshToken = await this.signRefreshToken(userId, sid);

    const tokenHash = this.tokenHasherService.hashToken(
      refreshToken,
      this.refreshTokenHashSecret,
    );

    const expiresAt = new Date(Date.now() + this.refreshTtlSeconds * 1000);

    await this.refreshTokenRepository.create({
      sid: sid,
      userId,
      tokenHash,
      expiresAt,
    });

    return {
      userId,
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  async signOut(refresh: string): Promise<void> {
    try {
      const payload: { sid: string } = await this.jwtService.verifyAsync(
        refresh,
        {
          secret: this.jwtRefreshSecret,
        },
      );

      await this.revokeRefreshToken(payload.sid);
    } catch {
      /* empty */
    }
  }

  async refresh(userId: string, currentRefreshToken: string) {
    const isValid = await this.validateRefreshToken(currentRefreshToken);

    if (!isValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const sid = generateId();

    const accessToken = await this.signAccessToken(userId);
    const refreshToken = await this.signRefreshToken(userId, sid);

    await this.rotateRefreshToken({
      userId,
      oldSessionSid: isValid.sessionId,
      newSid: sid,
      newRawRefreshToken: refreshToken,
    });

    return {
      userId,
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  async validateRefreshToken(rawRefreshToken: string) {
    const payload: RefreshTokenPayload = await this.jwtService.verifyAsync(
      rawRefreshToken,
      {
        secret: this.jwtRefreshSecret,
      },
    );

    const session = await this.refreshTokenRepository.findById(payload.sid);

    if (!session) {
      throw new UnauthorizedException('Session not found');
    }

    if (session.userId !== payload.sub) {
      throw new UnauthorizedException('Invalid session owner');
    }

    if (session.revokedAt) {
      throw new UnauthorizedException('Session revoked');
    }

    const matches = this.tokenHasherService.verifyToken(
      rawRefreshToken,
      this.refreshTokenHashSecret,
      session.tokenHash,
    );

    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return {
      userId: payload.sub,
      sessionId: payload.sid,
    };
  }

  async rotateRefreshToken({
    userId,
    oldSessionSid,
    newSid,
    newRawRefreshToken,
  }: {
    newSid: string;
    userId: string;
    oldSessionSid: string;
    newRawRefreshToken: string;
  }) {
    const tokenHash = this.tokenHasherService.hashToken(
      newRawRefreshToken,
      this.refreshTokenHashSecret,
    );

    const expiresAt = new Date(Date.now() + this.refreshTtlSeconds * 1000);

    await this.refreshTokenRepository.create({
      sid: newSid,
      userId,
      tokenHash,
      expiresAt,
    });

    await this.refreshTokenRepository.revoke(oldSessionSid);
  }

  private async signAccessToken(userId: string): Promise<string> {
    const payload: AccessTokenPayload = { sub: userId };
    return this.jwtService.signAsync(payload, {
      expiresIn: this.accessTtlSeconds,
    });
  }

  private async signRefreshToken(userId: string, sid: string): Promise<string> {
    const payload: RefreshTokenPayload = { sub: userId, sid };
    return this.jwtService.signAsync(payload, {
      secret: this.jwtRefreshSecret,
      expiresIn: this.refreshTtlSeconds,
    });
  }

  private async revokeRefreshToken(sid: string) {
    await this.refreshTokenRepository.revoke(sid);
  }
}
