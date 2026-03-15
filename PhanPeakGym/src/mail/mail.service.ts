import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { getMailConfig, MailConfig } from '../config/mail.config';
import { Transporter } from 'nodemailer';

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: Array<{
    filename: string;
    path?: string;
    content?: string | Buffer;
    contentType?: string;
  }>;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter;
  private config: MailConfig;

  constructor(private configService: ConfigService) {
    this.config = getMailConfig(configService);
    this.initializeTransporter();
  }

  /**
   * Initialize SMTP transporter
   * Can be overridden to use different email providers
   */
  private initializeTransporter(): void {
    try {
      this.transporter = nodemailer.createTransport({
        host: this.config.host,
        port: this.config.port,
        secure: this.config.secure,
        auth: this.config.auth,
        tls: {
          rejectUnauthorized: false, // Set to true in production with valid certificates
        },
      });

      this.logger.log(`Mail service initialized with host: ${this.config.host}`);
    } catch (error) {
      this.logger.error('Failed to initialize mail transporter', error);
      throw error;
    }
  }

  /**
   * Verify SMTP connection
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      this.logger.log('SMTP connection verified successfully');
      return true;
    } catch (error) {
      this.logger.error('SMTP connection verification failed', error);
      return false;
    }
  }

  /**
   * Send email
   * @param options Email options
   * @returns Promise with message info
   */
  async sendMail(options: SendMailOptions): Promise<nodemailer.SentMessageInfo> {
    try {
      const mailOptions = {
        from: `"${this.config.from.name}" <${this.config.from.email}>`,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || this.htmlToText(options.html),
        cc: options.cc ? (Array.isArray(options.cc) ? options.cc.join(', ') : options.cc) : undefined,
        bcc: options.bcc ? (Array.isArray(options.bcc) ? options.bcc.join(', ') : options.bcc) : undefined,
        replyTo: this.config.replyTo || this.config.from.email,
        attachments: options.attachments,
      };

      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully to ${options.to}`);
      this.logger.debug(`Message ID: ${info.messageId}`);
      
      return info;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}`, error);
      throw error;
    }
  }

  /**
   * Send email to multiple recipients
   * @param options Email options
   * @returns Promise with message info
   */
  async sendBulkMail(options: SendMailOptions): Promise<nodemailer.SentMessageInfo> {
    if (!Array.isArray(options.to)) {
      return this.sendMail(options);
    }

    // Send to all recipients
    return this.sendMail(options);
  }

  /**
   * Convert HTML to plain text (simple implementation)
   * Can be enhanced with a library like html-to-text
   */
  private htmlToText(html: string): string {
    return html
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }

  /**
   * Get mail configuration (for testing/debugging)
   */
  getConfig(): Omit<MailConfig, 'auth'> {
    return {
      host: this.config.host,
      port: this.config.port,
      secure: this.config.secure,
      from: this.config.from,
      replyTo: this.config.replyTo,
    };
  }
}

