import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from 'prisma/generated/client';
import { PrismaService } from 'src/prisma.service';
import { UserService } from '../user/user.service';
import { SignUpRequestDto } from './dto/signup.request.dto';
import { PasswordHasherService } from './password-hasher.service';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private passwordHasher: PasswordHasherService,
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async signup({ email, password }: SignUpRequestDto): Promise<boolean> {
    const trimedEmail = this.trimEmail(email);
    const passwordHash = await this.passwordHasher.hashPassword(password);

    // TODO: Ajouter la gestion des erreur !!
    try {
      await this.prisma.user.create({
        data: {
          email: trimedEmail,
          passwordHash: passwordHash,
        },
      });
    } catch (error) {
      console.log('error:', error);
    }

    return true;
  }

  async validateUser(
    email: string,
    inputPassword: string,
  ): Promise<Omit<User, 'passwordHash'> | null> {
    const user = await this.userService.findUserByEmail(this.trimEmail(email));

    if (!user?.passwordHash) return null;

    const ok = await this.passwordHasher.verifyPassword(
      user.passwordHash,
      inputPassword,
    );

    if (!ok) return null;

    // Return a copy without passwordHash (no mutation)
    const { passwordHash, ...safeUser } = user;
    void passwordHash;
    return safeUser;
  }

  /**
   * TODO: Keep only one beetween login and signin
   * * update : keep signin
   */
  async login(user: { id: string; email: string }) {
    // TODO: REMOVE user.email !!
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }

  async signIn({
    email,
    password,
  }: {
    email: string;
    password: string;
  }): Promise<{ access_token: string }> {
    const user = await this.userService.findUserByEmail(this.trimEmail(email));
    if (!user?.passwordHash) {
      throw new UnauthorizedException();
    }

    const ok = await this.passwordHasher.verifyPassword(
      user.passwordHash,
      password,
    );
    if (!ok) {
      throw new UnauthorizedException();
    }
    // TODO: REMOVE user.email !!
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }

  private trimEmail(email: string): string {
    return email.trim().toLocaleLowerCase();
  }
}
