import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sgMail from '@sendgrid/mail';

export interface RegistrationConfirmationData {
  businessName: string;
  email: string;
}

export interface AccountApprovalData {
  businessName: string;
  email: string;
  approvedAt: Date;
}

export interface AccountRejectionData {
  businessName: string;
  email: string;
  reason: string;
}

export interface BalanceAdjustmentData {
  businessName: string;
  email: string;
  type: 'ADD' | 'REMOVE';
  amount: number;
  newBalance: number;
  reason: string;
  adjustedAt: Date;
}

export interface PaymentConfirmationData {
  businessName: string;
  email: string;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  completedAt: Date;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly fromEmail: string;
  private readonly isEnabled: boolean;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('EMAIL_SENDGRID_API_KEY') || 
                    this.configService.get<string>('SENDGRID_API_KEY');
    this.fromEmail = this.configService.get<string>('EMAIL_FROM') || 'noreply@paymentplatform.com';
    
    if (apiKey && apiKey !== 'your-sendgrid-api-key') {
      sgMail.setApiKey(apiKey);
      this.isEnabled = true;
      this.logger.log('Email service initialized with SendGrid');
    } else {
      this.isEnabled = false;
      this.logger.warn('Email service disabled - no valid SendGrid API key configured');
    }
  }

  async sendRegistrationConfirmation(data: RegistrationConfirmationData): Promise<void> {
    const subject = 'Welcome to Payment Platform - Registration Received';
    const html = this.getRegistrationConfirmationTemplate(data);
    
    await this.sendEmail(data.email, subject, html);
  }

  async sendAccountApproval(data: AccountApprovalData): Promise<void> {
    const subject = 'Your Payment Platform Account Has Been Approved';
    const html = this.getAccountApprovalTemplate(data);
    
    await this.sendEmail(data.email, subject, html);
  }

  async sendAccountRejection(data: AccountRejectionData): Promise<void> {
    const subject = 'Payment Platform Account Application Update';
    const html = this.getAccountRejectionTemplate(data);
    
    await this.sendEmail(data.email, subject, html);
  }

  async sendBalanceAdjustment(data: BalanceAdjustmentData): Promise<void> {
    const subject = `Account Balance ${data.type === 'ADD' ? 'Credit' : 'Debit'} Notification`;
    const html = this.getBalanceAdjustmentTemplate(data);
    
    await this.sendEmail(data.email, subject, html);
  }

  async sendPaymentConfirmation(data: PaymentConfirmationData): Promise<void> {
    const subject = 'Payment Received - Transaction Confirmation';
    const html = this.getPaymentConfirmationTemplate(data);
    
    await this.sendEmail(data.email, subject, html);
  }

  private async sendEmail(to: string, subject: string, html: string): Promise<void> {
    if (!this.isEnabled) {
      this.logger.warn(`Email sending disabled. Would have sent: ${subject} to ${to}`);
      return;
    }

    try {
      const msg = {
        to,
        from: this.fromEmail,
        subject,
        html,
      };

      await sgMail.send(msg);
      this.logger.log(`Email sent successfully to ${to}: ${subject}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to send email to ${to}: ${errorMessage}`, errorStack);
      throw error;
    }
  }

  private getRegistrationConfirmationTemplate(data: RegistrationConfirmationData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9fafb; padding: 30px; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
            .button { background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Payment Platform</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.businessName},</h2>
              <p>Thank you for registering with Payment Platform. We have received your merchant account application.</p>
              <p><strong>What happens next?</strong></p>
              <ul>
                <li>Our team will review your application</li>
                <li>This process typically takes 1-2 business days</li>
                <li>You will receive an email notification once your account is reviewed</li>
              </ul>
              <p>If you have any questions, please don't hesitate to contact our support team.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Payment Platform. All rights reserved.</p>
              <p>This is an automated message, please do not reply to this email.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getAccountApprovalTemplate(data: AccountApprovalData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #10B981; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9fafb; padding: 30px; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
            .success-badge { background-color: #D1FAE5; color: #065F46; padding: 8px 16px; border-radius: 20px; display: inline-block; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Account Approved!</h1>
            </div>
            <div class="content">
              <h2>Congratulations ${data.businessName}!</h2>
              <div class="success-badge">✓ Account Activated</div>
              <p>Your merchant account has been approved and is now active. You can start accepting payments immediately.</p>
              <p><strong>Next Steps:</strong></p>
              <ul>
                <li>Log in to your merchant dashboard</li>
                <li>Configure your payment methods</li>
                <li>Integrate our payment API into your platform</li>
                <li>Start accepting payments from your customers</li>
              </ul>
              <p><strong>Approved on:</strong> ${new Date(data.approvedAt).toLocaleString()}</p>
              <p>Welcome aboard! We're excited to help you grow your business.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Payment Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getAccountRejectionTemplate(data: AccountRejectionData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #EF4444; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9fafb; padding: 30px; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
            .reason-box { background-color: #FEE2E2; border-left: 4px solid #EF4444; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Account Application Update</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.businessName},</h2>
              <p>Thank you for your interest in Payment Platform. After careful review, we are unable to approve your merchant account application at this time.</p>
              <div class="reason-box">
                <strong>Reason:</strong><br>
                ${data.reason}
              </div>
              <p><strong>What you can do:</strong></p>
              <ul>
                <li>Review the reason provided above</li>
                <li>Address any issues mentioned</li>
                <li>Contact our support team if you have questions</li>
                <li>Reapply once you've addressed the concerns</li>
              </ul>
              <p>We appreciate your understanding and hope to work with you in the future.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Payment Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getBalanceAdjustmentTemplate(data: BalanceAdjustmentData): string {
    const isCredit = data.type === 'ADD';
    const color = isCredit ? '#10B981' : '#F59E0B';
    const icon = isCredit ? '💰' : '📤';
    const action = isCredit ? 'credited to' : 'debited from';
    
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: ${color}; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9fafb; padding: 30px; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
            .amount-box { background-color: white; border: 2px solid ${color}; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
            .amount { font-size: 32px; font-weight: bold; color: ${color}; }
            .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${icon} Balance Adjustment</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.businessName},</h2>
              <p>A balance adjustment has been ${action} your account.</p>
              <div class="amount-box">
                <div class="amount">${isCredit ? '+' : '-'}$${data.amount.toFixed(2)}</div>
              </div>
              <div class="info-row">
                <span><strong>Transaction Type:</strong></span>
                <span>${isCredit ? 'Credit' : 'Debit'}</span>
              </div>
              <div class="info-row">
                <span><strong>New Balance:</strong></span>
                <span>$${data.newBalance.toFixed(2)}</span>
              </div>
              <div class="info-row">
                <span><strong>Date:</strong></span>
                <span>${new Date(data.adjustedAt).toLocaleString()}</span>
              </div>
              <div class="info-row" style="border-bottom: none;">
                <span><strong>Reason:</strong></span>
                <span>${data.reason}</span>
              </div>
              <p style="margin-top: 20px;">If you have any questions about this adjustment, please contact our support team.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Payment Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getPaymentConfirmationTemplate(data: PaymentConfirmationData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #10B981; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9fafb; padding: 30px; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
            .success-icon { font-size: 48px; text-align: center; margin: 20px 0; }
            .transaction-box { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
            .amount { font-size: 28px; font-weight: bold; color: #10B981; text-align: center; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✓ Payment Received</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.businessName},</h2>
              <div class="success-icon">✅</div>
              <p>Great news! You've received a payment.</p>
              <div class="amount">+${data.currency} ${data.amount.toFixed(2)}</div>
              <div class="transaction-box">
                <div class="info-row">
                  <span><strong>Transaction ID:</strong></span>
                  <span>${data.transactionId}</span>
                </div>
                <div class="info-row">
                  <span><strong>Payment Method:</strong></span>
                  <span>${data.paymentMethod}</span>
                </div>
                <div class="info-row">
                  <span><strong>Amount:</strong></span>
                  <span>${data.currency} ${data.amount.toFixed(2)}</span>
                </div>
                <div class="info-row" style="border-bottom: none;">
                  <span><strong>Completed:</strong></span>
                  <span>${new Date(data.completedAt).toLocaleString()}</span>
                </div>
              </div>
              <p>The funds have been credited to your account balance and are available for use.</p>
              <p>You can view the full transaction details in your merchant dashboard.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Payment Platform. All rights reserved.</p>
              <p>Transaction ID: ${data.transactionId}</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}
