import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import { nanoid } from 'nanoid';
import crypto from 'node:crypto';
import { getEnv } from 'src/config/env.schema';
import { PrismaService } from 'src/prisma.service';
import { CONSTS_AUTH } from '../../config/constants/auth.const';
import { UserService } from '../user/user.service';
import { SignUpRequestDto } from './dto/signup.request.dto';
import { PasswordHasherService } from './password-hasher.service';

export type AccessTokenPayload = {
  sub: string;
};

@Injectable()
export class AuthService {
  private refreshTokenHashSecret: string;
  private jwtRefreshSecret: string;
  private jwtRefreshExpiresIn: number;
  private jwtAccessExpiresIn: number;
  // constants
  private CONSTS_AUTH = CONSTS_AUTH;
  private MILLISECONDS_IN_SECOND: number = 1000;
  private DAYS_IN_MONTH: number = 30;

  constructor(
    private userService: UserService,
    private passwordHasher: PasswordHasherService,
    private jwtService: JwtService,
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    this.refreshTokenHashSecret = getEnv(
      this.config,
      'REFRESH_TOKEN_HASH_SECRET',
    );
    this.jwtRefreshSecret = getEnv(this.config, 'JWT_REFRESH_SECRET');
    this.jwtRefreshExpiresIn =
      getEnv(this.config, 'JWT_REFRESH_EXPIRES_IN') ??
      this.CONSTS_AUTH.cookies.refreshToken.expireIn;
    this.jwtAccessExpiresIn =
      getEnv(this.config, 'JWT_ACCESS_EXPIRES_IN') ??
      this.CONSTS_AUTH.cookies.accessToken.expireIn;
  }

  async signUp({ email, password }: SignUpRequestDto) {
    const trimedEmail = this.trimEmail(email);
    const passwordHash = await this.passwordHasher.hashPassword(password);

    // TODO: Ajouter la gestion des erreur !!
    const user = await this.prisma.user.create({
      data: {
        email: trimedEmail,
        passwordHash: passwordHash,
      },
      select: {
        id: true,
      },
    });

    return await this.signIn(user.id);
  }

  async validateUser(
    email: string,
    inputPassword: string,
  ): Promise<string | null> {
    const user = await this.userService.findUserByEmail(this.trimEmail(email));

    if (!user?.passwordHash) return null;

    const ok = await this.passwordHasher.verifyPassword(
      user.passwordHash,
      inputPassword,
    );

    if (!ok) return null;

    return user.id;
  }

  async signIn(userId: string): Promise<{
    userId: string;
    access_token: string;
    refresh_token: string;
  }> {
    const sid = this.generateId();

    const accessToken = await this.signAccessToken(userId);
    const refreshToken = await this.signRefressToken(userId, sid);

    const tokenHash = this.hashRefreshToken(
      refreshToken,
      this.refreshTokenHashSecret,
    );

    const expiresAt = this.addDays(new Date(), this.DAYS_IN_MONTH);

    await this.prisma.refreshToken.create({
      data: {
        id: sid,
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return {
      userId,
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  /**
   * TODO:
   * - remove magic strings
   */
  setAuthCookies(
    res: Response,
    tokens: { access_token: string; refresh_token: string },
  ) {
    const { accessToken, refreshToken } = this.CONSTS_AUTH.cookies;

    res.cookie(accessToken.name, tokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: this.jwtAccessExpiresIn * this.MILLISECONDS_IN_SECOND,
    });

    res.cookie(refreshToken.name, tokens.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/auth/refresh',
      maxAge: this.jwtRefreshExpiresIn * this.MILLISECONDS_IN_SECOND,
    });
  }

  private async signAccessToken(userId: string): Promise<string> {
    const payload: AccessTokenPayload = { sub: userId };
    return await this.jwtService.signAsync(payload);
  }

  private async signRefressToken(userId: string, sid: string): Promise<string> {
    return await this.jwtService.signAsync(
      { sub: userId, sid },
      {
        secret: this.jwtRefreshSecret,
        expiresIn: this.jwtRefreshExpiresIn,
      },
    );
  }

  private hashRefreshToken(token: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(token).digest('hex');
  }

  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  private trimEmail(email: string): string {
    return email.trim().toLocaleLowerCase();
  }

  private generateId(): string {
    return nanoid(this.CONSTS_AUTH.nanoidSize);
  }
}
