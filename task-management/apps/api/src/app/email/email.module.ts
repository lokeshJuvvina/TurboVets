import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        // const smtpHost = configService.get('SMTP_HOST', 'smtp.gmail.com');
// const smtpPort = configService.get('SMTP_PORT', '587');
// const smtpUser = configService.get('SMTP_USER', 'urlokesh27@gmail.com');
// const smtpPass = configService.get('SMTP_PASS', 'dvnbnitjlfwcemcm');
// const smtpFrom = configService.get('SMTP_FROM', '"Task Management" <noreply@taskmanagement.com>');

const smtpHost = 'smtp.gmail.com'
const smtpPort = '587'
const smtpUser = 'urlokesh27@gmail.com'
const smtpPass = 'dvnbnitjlfwcemcm'
const smtpFrom = '"Task Management" <noreply@taskmanagement.com>'
        return {
          transport: {
            host: smtpHost,
            port: parseInt(smtpPort),
            secure: false, // true for 465, false for other ports
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          },
          defaults: {
            from: smtpFrom,
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
