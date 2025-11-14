# Payment Gateway Integration Guide

This document provides information about the payment gateway integrations implemented in the Payment Service Platform.

## Overview

The platform supports four payment methods:
- **Stripe** - Credit/debit card payments
- **Alipay** - Chinese payment platform
- **UnionPay** - Chinese bank card payment network
- **Crypto** - Cryptocurrency payments (to be implemented)

## Architecture

### Payment Service Abstraction Layer

The `PaymentService` class provides a unified interface for all payment providers:

```typescript
import { paymentService } from './services/payment.service';
import { PaymentMethod } from './types/payment.types';

// Process a payment
const response = await paymentService.processPayment({
  merchantId: 'merchant_123',
  amount: 100.00,
  currency: 'USD',
  paymentMethod: PaymentMethod.STRIPE,
  customerEmail: 'customer@example.com',
});

// Calculate fees
const fee = paymentService.calculateFee(100.00, PaymentMethod.STRIPE);
const netAmount = paymentService.calculateNetAmount(100.00, PaymentMethod.STRIPE);

// Refund a payment
const refund = await paymentService.refundPayment({
  transactionId: 'txn_123',
  amount: 50.00,
  reason: 'Customer request',
}, PaymentMethod.STRIPE);

// Get payment status
const status = await paymentService.getPaymentStatus('txn_123', PaymentMethod.STRIPE);

// Verify webhook
const isValid = paymentService.verifyWebhook(
  PaymentMethod.STRIPE,
  webhookPayload,
  signature
);
```

## Fee Configuration

Default fee structure:

| Payment Method | Percentage | Fixed Fee |
|---------------|-----------|-----------|
| Stripe        | 2.9%      | $0.30     |
| Alipay        | 2.5%      | $0.00     |
| UnionPay      | 2.8%      | $0.00     |
| Crypto        | 1.0%      | $0.00     |

Fees can be updated programmatically:

```typescript
paymentService.updateFeeConfig(PaymentMethod.STRIPE, {
  percentage: 0.029,
  fixed: 0.30,
  min: 0.50,
  max: 100.00,
});
```

## Provider Implementations

### Stripe Provider

**Features:**
- Payment Intent API for secure payments
- Webhook signature verification
- Refund support
- Real-time payment status

**Configuration:**
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Usage:**
```typescript
const stripeProvider = new StripePaymentProvider({
  secretKey: process.env.STRIPE_SECRET_KEY,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
});
```

### Alipay Provider

**Features:**
- Web payment integration
- Callback verification
- Refund support
- Transaction query

**Configuration:**
```env
ALIPAY_APP_ID=your_app_id
ALIPAY_PRIVATE_KEY=your_private_key
ALIPAY_PUBLIC_KEY=alipay_public_key
ALIPAY_RETURN_URL=http://localhost:3000/api/webhooks/alipay/return
ALIPAY_NOTIFY_URL=http://localhost:3000/api/webhooks/alipay/notify
```

**Usage:**
```typescript
const alipayProvider = new AlipayPaymentProvider({
  appId: process.env.ALIPAY_APP_ID,
  privateKey: process.env.ALIPAY_PRIVATE_KEY,
  alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY,
});
```

### UnionPay Provider

**Features:**
- Web payment form generation
- Signature-based security
- Refund support
- Transaction query

**Configuration:**
```env
UNIONPAY_MERCHANT_ID=your_merchant_id
UNIONPAY_SECRET_KEY=your_secret_key
UNIONPAY_SIGN_CERT_PATH=./certs/sign.pfx
UNIONPAY_VERIFY_CERT_PATH=./certs/verify.cer
UNIONPAY_RETURN_URL=http://localhost:3000/api/webhooks/unionpay/return
UNIONPAY_NOTIFY_URL=http://localhost:3000/api/webhooks/unionpay/notify
```

**Usage:**
```typescript
const unionpayProvider = new UnionPayPaymentProvider({
  merchantId: process.env.UNIONPAY_MERCHANT_ID,
  secretKey: process.env.UNIONPAY_SECRET_KEY,
});
```

## Payment Flow

### 1. Incoming Payment (Customer pays Merchant)

```
Customer → Payment Gateway → Webhook → Update Balance → Notify Merchant
```

1. Merchant creates payment request
2. Customer completes payment through gateway
3. Gateway sends webhook notification
4. Platform verifies webhook signature
5. Platform updates merchant balance
6. Platform sends confirmation to merchant

### 2. Outgoing Payment (Merchant pays Customer/Vendor)

```
Merchant → Check Balance → Process Payment → Deduct Balance → Update Status
```

1. Merchant initiates payment
2. Platform checks sufficient balance
3. Platform processes payment through gateway
4. Platform deducts amount + fees from balance
5. Platform updates transaction status

## Webhook Handling

Each provider has specific webhook handling:

### Stripe Webhooks
- Endpoint: `POST /api/webhooks/stripe`
- Signature header: `stripe-signature`
- Events: `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`

### Alipay Callbacks
- Endpoint: `POST /api/webhooks/alipay/notify`
- Signature in payload: `sign` parameter
- Statuses: `TRADE_SUCCESS`, `TRADE_FINISHED`, `TRADE_CLOSED`

### UnionPay Callbacks
- Endpoint: `POST /api/webhooks/unionpay/notify`
- Signature in payload: `signature` parameter
- Response codes: `00` (success), `03-05` (processing), others (failed)

## Testing

### Test Mode Configuration

All providers support sandbox/test environments:

```typescript
const provider = new StripePaymentProvider({
  secretKey: 'sk_test_...',
  environment: 'sandbox',
});
```

### Test Cards (Stripe)

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Requires authentication: `4000 0025 0000 3155`

### Testing Webhooks

Use provider-specific CLI tools or webhook testing services:

```bash
# Stripe CLI
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Manual testing with curl
curl -X POST http://localhost:3000/api/webhooks/stripe \
  -H "stripe-signature: test_signature" \
  -d @webhook_payload.json
```

## Error Handling

All providers throw descriptive errors:

```typescript
try {
  const response = await paymentService.processPayment(request);
} catch (error) {
  console.error('Payment failed:', error.message);
  // Handle error appropriately
}
```

Common error scenarios:
- Invalid credentials
- Insufficient balance
- Network timeout
- Invalid webhook signature
- Payment declined by gateway

## Security Considerations

1. **API Keys**: Store in environment variables, never commit to version control
2. **Webhook Signatures**: Always verify before processing
3. **HTTPS**: Use HTTPS in production for all webhook endpoints
4. **Rate Limiting**: Implement rate limiting on payment endpoints
5. **Idempotency**: Use idempotency keys to prevent duplicate charges
6. **Logging**: Log all payment operations for audit trail

## Next Steps

To complete the payment integration:

1. Implement webhook endpoints (Task 9.3)
2. Create payment reception API (Task 9)
3. Create payment sending API (Task 10)
4. Add cryptocurrency support (Task 8)
5. Implement transaction management (Task 11)

## Support

For provider-specific documentation:
- [Stripe API Docs](https://stripe.com/docs/api)
- [Alipay API Docs](https://global.alipay.com/docs/ac/global/overview)
- [UnionPay API Docs](https://open.unionpay.com/)
