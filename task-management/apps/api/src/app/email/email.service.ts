import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

export interface InvitationEmailData {
  to: string;
  name: string;
  email: string;
  password: string;
  organizationName: string;
  role: string;
}

@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendInvitationEmail(data: InvitationEmailData): Promise<boolean> {
    try {
      const htmlContent = this.generateInvitationHTML(data);
      
      await this.mailerService.sendMail({
        to: data.to,
        subject: `Welcome to ${data.organizationName} - Task Management System`,
        html: htmlContent,
      });
      
      return true;
    } catch (error: any) {
      console.error('Failed to send invitation email:', error?.message);
      return false;
    }
  }

  async validateEmail(email: string): Promise<boolean> {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private generateInvitationHTML(data: InvitationEmailData): string {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to ${data.organizationName}</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .container {
                background-color: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0,0,0,0.1);
            }
            .header {
                text-align: center;
                margin-bottom: 30px;
                padding-bottom: 20px;
                border-bottom: 2px solid #3b82f6;
            }
            .logo {
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #3b82f6, #8b5cf6);
                border-radius: 15px;
                margin: 0 auto 15px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 24px;
                font-weight: bold;
            }
            .title {
                color: #1f2937;
                font-size: 24px;
                margin: 0;
            }
            .subtitle {
                color: #6b7280;
                font-size: 16px;
                margin: 5px 0 0 0;
            }
            .content {
                margin-bottom: 30px;
            }
            .credentials-box {
                background-color: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                padding: 20px;
                margin: 20px 0;
            }
            .credential-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 10px 0;
                border-bottom: 1px solid #e2e8f0;
            }
            .credential-item:last-child {
                border-bottom: none;
            }
            .credential-label {
                font-weight: 600;
                color: #374151;
            }
            .credential-value {
                font-family: 'Courier New', monospace;
                background-color: #1f2937;
                color: #f9fafb;
                padding: 5px 10px;
                border-radius: 4px;
                font-size: 14px;
            }
            .role-badge {
                display: inline-block;
                background: linear-gradient(135deg, #3b82f6, #2563eb);
                color: white;
                padding: 5px 15px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 600;
                text-transform: uppercase;
            }
            .cta-button {
                display: inline-block;
                background: linear-gradient(135deg, #3b82f6, #2563eb);
                color: white;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 8px;
                font-weight: 600;
                text-align: center;
                margin: 20px 0;
                transition: transform 0.2s;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #e2e8f0;
                color: #6b7280;
                font-size: 14px;
            }
            .warning {
                background-color: #fef3c7;
                border: 1px solid #f59e0b;
                border-radius: 6px;
                padding: 15px;
                margin: 20px 0;
                color: #92400e;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">TM</div>
                <h1 class="title">Welcome to ${data.organizationName}!</h1>
                <p class="subtitle">Task Management System</p>
            </div>

            <div class="content">
                <p>Hello <strong>${data.name}</strong>,</p>
                
                <p>You have been invited to join <strong>${data.organizationName}</strong> as a <span class="role-badge">${data.role}</span> in our Task Management System.</p>

                <div class="credentials-box">
                    <h3 style="margin-top: 0; color: #1f2937;">Your Login Credentials:</h3>
                    <div class="credential-item">
                        <span class="credential-label">Email:</span>
                        <span class="credential-value">${data.email}</span>
                    </div>
                    <div class="credential-item">
                        <span class="credential-label">Password:</span>
                        <span class="credential-value">${data.password}</span>
                    </div>
                </div>

                <div class="warning">
                    <strong>⚠️ Important:</strong> Please change your password after your first login for security purposes.
                </div>

                <p>Click the button below to access your account:</p>
                
                <div style="text-align: center;">
                    <a href="http://localhost:4200/login" class="cta-button">Access Your Account</a>
                </div>

                <p>If you have any questions or need assistance, please contact your administrator.</p>
            </div>

            <div class="footer">
                <p>This is an automated message. Please do not reply to this email.</p>
                <p>&copy; 2024 Task Management System. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    `;
  }
}
