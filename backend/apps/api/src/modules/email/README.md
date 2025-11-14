# Email Notification System

This module provides email notification functionality for the Payment Service Platform using SendGrid.

## Features

- **Registration Confirmation**: Sent within 60 seconds of merchant registration
- **Account Approval**: Sent when admin approves a merchant account
- **Account Rejection**: Sent when admin rejects a merchant account with reason
- **Balance Adjustment**: Sent within 60 seconds when admin adjusts merchant balance
- **Payment Confirmation**: Sent within 60 seconds when a payment is completed

## Configuration

Add the following environment variables to your `.env` file:

```env
EMAIL_PROVIDER=sendgrid
EMAIL_FROM=noreply@paymentplatform.com
SENDGRID_API_KEY=your-sendgrid-api-key
```

## Services

### EmailService

Core service that handles sending emails via SendGrid.

**Methods:**
- `sendRegistrationConfirmation(data)` - Send registration confirmation email
- `sendAccountApproval(data)` - Send account approval email
- `sendAccountRejection(data)` - Send account rejection email
- `sendBalanceAdjustment(data)` - Send balance adjustment notification
- `sendPaymentConfirmation(data)` - Send payment confirmation email

### EmailQueueService

Handles email queuing and retry logic to ensure reliable delivery.

**Features:**
- Automatic retry with exponential backoff (5s, 15s, 60s)
- Maximum 3 attempts per email
- Queue monitoring and status tracking
- Non-blocking email sending

## Usage Examples

### In AuthService (Registration)

```typescript
import { EmailQueueService } from '../email/email-queue.service';

constructor(private emailQueue: EmailQueueService) {}

async registerMerchant(dto: RegisterMerchantDto) {
  // ... create user and merchant profile ...
  
  await this.emailQueue.queueRegistrationConfirmation({
    businessName: dto.businessName,
    email: dto.email,
  });
}
```

### In AdminService (Approval/Rejection)

```typescript
async approveMerchant(merchantId: string, adminId: string) {
  // ... update merchant status ...
  
  await this.emailQueue.queueAccountApproval({
    businessName: merchant.businessName,
    email: merchant.user.email,
    approvedAt: new Date(),
  });
}

async rejectMerchant(merchantId: string, adminId: string, reason: string) {
  // ... update merchant status ...
  
  await this.emailQueue.queueAccountRejection({
    businessName: merchant.businessName,
    email: merchant.user.email,
    reason,
  });
}
```

### In AdminService (Balance Adjustment)

```typescript
async adjustMerchantBalance(merchantId: string, adminId: string, amount: number, type: 'ADD' | 'REMOVE', reason: string) {
  // ... update balance ...
  
  await this.emailQueue.queueBalanceAdjustment({
    businessName: merchant.businessName,
    email: merchant.user.email,
    type,
    amount,
    newBalance,
    reason,
    adjustedAt: new Date(),
  });
}
```

### In PaymentService (Payment Confirmation)

```typescript
async completeIncomingPayment(transactionId: string) {
  // ... update transaction and balance ...
  
  await this.emailQueue.queuePaymentConfirmation({
    businessName: merchant.businessName,
    email: merchant.user.email,
    transactionId: transaction.id,
    amount: netAmount,
    currency: transaction.currency,
    paymentMethod: 'Stripe',
    completedAt: new Date(),
  });
}
```

## Email Templates

All email templates are responsive HTML emails with:
- Professional styling
- Clear call-to-action sections
- Transaction/adjustment details
- Company branding
- Footer with legal information

## Error Handling

- If SendGrid API key is not configured, emails are logged but not sent (development mode)
- Failed emails are automatically retried up to 3 times
- All email operations are logged for monitoring
- Errors are caught and logged without blocking the main application flow

## Testing

In development, if no valid SendGrid API key is configured, the service will log email attempts without actually sending them. This allows for testing without requiring a SendGrid account.

To test with actual email sending:
1. Sign up for a SendGrid account (free tier available)
2. Create an API key with "Mail Send" permissions
3. Add the API key to your `.env` file
4. Verify your sender email address in SendGrid

## Requirements Satisfied

- ✅ 1.3: Registration confirmation email sent within 60 seconds
- ✅ 2.2: Account approval notification email
- ✅ 2.3: Account rejection notification email with reason
- ✅ 3.5: Balance adjustment notification email sent within 60 seconds
- ✅ 5.5: Payment confirmation notification sent within 60 seconds
- ✅ Retry logic for failed email sends
