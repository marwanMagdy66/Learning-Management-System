import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

@Injectable()
export class EmailService implements OnModuleInit {
  private transporter: Transporter;
  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.transporter = createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASS'),
      },
    });
    this.transporter.verify((error, success) => {
      if (error) {
        console.log(error);
      } else {
        console.log('SMTP server is ready to send emails');
      }
    });
  }
    async sendEmail(to:string, subject:string, html:string) {
        return this.transporter.sendMail({
            from: `"LMS Support" <${this.configService.getOrThrow<string>('SMTP_USER')}>`,
            to,
            subject,
            html,
        });
    
  }
}
