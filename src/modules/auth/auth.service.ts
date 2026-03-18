import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { generateId } from 'src/common/utils/ids';
import { getEnv } from 'src/config/env.schema';
import { PasswordHasherService } from '../security/password-hasher.service';
import { TokenHasherService } from '../security/token-hasher.service';
import { UserService } from '../user/user.service';
import { SignUpRequestDto } from './dto/signup.request.dto';
import { RefreshTokenRepository } from './refresh-token.repository';

export type AccessTokenPayload = {
  sub: string;
};

@Injectable()
export class AuthService {
  private refreshTokenHashSecret: string;
  private jwtRefreshSecret: string;
  private refreshTtlSeconds: number;

  constructor(
    private userService: UserService,
    private passwordHasher: PasswordHasherService,
    private jwtService: JwtService,
    private config: ConfigService,
    private refreshTokenRepository: RefreshTokenRepository,
    private tokenHasherService: TokenHasherService,
  ) {
    this.refreshTokenHashSecret = getEnv(
      this.config,
      'REFRESH_TOKEN_HASH_SECRET',
    );
    this.jwtRefreshSecret = getEnv(this.config, 'JWT_REFRESH_SECRET');
    this.refreshTtlSeconds = getEnv(config, 'JWT_REFRESH_EXPIRES_IN');
  }

  async signUp({ email, password }: SignUpRequestDto) {
    const passwordHash = await this.passwordHasher.hashPassword(password);
    const userId = await this.userService.createLocalUser({
      email,
      passwordHash,
    });

    if (userId === undefined) {
      throw new InternalServerErrorException();
    }

    return this.signIn(userId);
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

    // TODO: Utiliser cette endroit comme exemple pour la gestion d'erreur
    await this.refreshTokenRepository.create({
      id: sid,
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

  private async signAccessToken(userId: string): Promise<string> {
    const payload: AccessTokenPayload = { sub: userId };
    return this.jwtService.signAsync(payload);
  }

  private async signRefreshToken(userId: string, sid: string): Promise<string> {
    return this.jwtService.signAsync(
      { sub: userId, sid },
      {
        secret: this.jwtRefreshSecret,
      },
    );
  }

  private async revokeRefreshToken(sid: string) {
    await this.refreshTokenRepository.revoke(sid);
  }
}
