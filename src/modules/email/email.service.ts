import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getEnv } from 'src/config/env.schema';

@Injectable()
export class EmailService {
  private frontendUrl: string;

  constructor(
    private readonly mailerService: MailerService,
    private readonly config: ConfigService,
  ) {
    this.frontendUrl = getEnv(this.config, 'FRONTEND_URL');
  }

  async sendEmailVerification(to: string, token: string): Promise<void> {
    const verifyUrl = `${this.frontendUrl}/auth/verify-email?token=${token}`;

    await this.mailerService.sendMail({
      to,
      subject: 'Confirm your email',
      html: `
        <p>Thanks for signing up!</p>
        <p>Click the link below to confirm your email address. This link expires in 72 hours.</p>
        <a href="${verifyUrl}">Confirm my email</a>
        <p>If you did not create an account, you can safely ignore this email.</p>
      `,
    });
  }
}
