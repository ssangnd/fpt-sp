import { ConfigService } from '@nestjs/config';

export interface MailConfig {
  host: string;
  port: number;
  secure: boolean; // true for 465, false for other ports
  auth: {
    user: string;
    pass: string;
  };
  from: {
    name: string;
    email: string;
  };
  replyTo?: string;
}

export const getMailConfig = (configService: ConfigService): MailConfig => {
  const smtpUser = configService.get<string>('SMTP_USER', '');
  const smtpFromEmail = configService.get<string>('SMTP_FROM_EMAIL', smtpUser);

  return {
    host: configService.get<string>('SMTP_HOST', 'smtp.gmail.com'),
    port: configService.get<number>('SMTP_PORT', 587),
    secure: configService.get<string>('SMTP_SECURE', 'false') === 'true', // 465 for SSL, 587 for TLS
    auth: {
      user: smtpUser,
      pass: configService.get<string>('SMTP_PASSWORD', ''),
    },
    from: {
      name: configService.get<string>('SMTP_FROM_NAME', 'PhanPeak Gym'),
      email: smtpFromEmail,
    },
    replyTo: configService.get<string>('SMTP_REPLY_TO'),
  };
};

