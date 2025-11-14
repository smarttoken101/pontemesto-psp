# Cryptocurrency Payment Implementation

## Overview
This document describes the cryptocurrency payment functionality implemented for the Payment Service Platform.

## Features Implemented

### 1. Crypto Payment Provider (`crypto.provider.ts`)
- **Supported Cryptocurrencies**: Bitcoin (BTC), Ethereum (ETH), and USDT
- **Wallet Generation**: Automatic generation of unique wallet addresses for each payment
- **QR Code Generation**: Creates QR codes for easy mobile payments
- **Blockchain Integration**: 
  - Web3.js for Ethereum and USDT transactions
  - bitcoinjs-lib with ECPair for Bitcoin transactions

### 2. Blockchain Monitoring Service (`blockchain-monitor.service.ts`)
- **Automated Monitoring**: Runs every 2 minutes to check pending crypto payments
- **Transaction Confirmation Tracking**:
  - BTC: Requires 3 confirmations
  - ETH: Requires 12 confirmations
  - USDT: Requires 12 confirmations (uses Ethereum network)
- **Exchange Rate Integration**: Fetches real-time rates from CoinGecko API
- **Balance Updates**: Automatically credits merchant accounts upon confirmation
- **Wallet Monitoring**: Checks wallet addresses for incoming payments

### 3. API Endpoints

#### POST `/api/payments/crypto/generate`
Generate a crypto payment address for receiving payments.

**Request Body:**
```json
{
  "merchantId": "string",
  "amount": number,
  "cryptoType": "BTC" | "ETH" | "USDT",
  "cryptoAmount": number,
  "customerEmail": "string" (optional)
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionId": "string",
    "cryptoType": "string",
    "walletAddress": "string",
    "amount": number,
    "qrCode": "string (base64 data URL)",
    "status": "PENDING",
    "expiresAt": "ISO date string"
  }
}
```

#### GET `/api/payments/:id/status`
Get the status of a payment including crypto transaction details.

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionId": "string",
    "type": "INCOMING",
    "paymentMethod": "CRYPTO",
    "amount": number,
    "fee": number,
    "currency": "USD",
    "status": "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED",
    "createdAt": "ISO date",
    "completedAt": "ISO date" (optional),
    "cryptoDetails": {
      "cryptoType": "BTC" | "ETH" | "USDT",
      "walletAddress": "string",
      "txHash": "string" (optional),
      "cryptoAmount": number,
      "exchangeRate": number,
      "confirmationStatus": "PENDING" | "CONFIRMING" | "CONFIRMED",
      "confirmations": number,
      "confirmedAt": "ISO date" (optional)
    }
  }
}
```

#### POST `/api/webhooks/crypto`
Handle blockchain confirmation webhooks from external monitoring services.

**Request Body:**
```json
{
  "transactionId": "string",
  "txHash": "string",
  "confirmations": number (optional)
}
```

#### GET `/api/payments/methods`
Get available payment methods including crypto options.

## Environment Variables

Add these to your `.env` file:

```env
# Ethereum RPC URL (Infura, Alchemy, or your own node)
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/your-infura-project-id

# Bitcoin network: mainnet or testnet
BTC_NETWORK=mainnet

# Optional: Bitcoin node URL for direct blockchain queries
BTC_NODE_URL=your_btc_node_url
```

## Database Schema

### CryptoTransaction Model
```prisma
model CryptoTransaction {
  id                 String             @id @default(uuid())
  transactionId      String             @unique
  cryptoType         CryptoType         // BTC, ETH, USDT
  walletAddress      String
  txHash             String?
  cryptoAmount       Decimal            @db.Decimal(20, 8)
  exchangeRate       Decimal            @db.Decimal(15, 2)
  confirmationStatus ConfirmationStatus // PENDING, CONFIRMING, CONFIRMED
  confirmations      Int                @default(0)
  confirmedAt        DateTime?
  
  transaction Transaction @relation(fields: [transactionId], references: [id])
}
```

## Payment Flow

1. **Payment Request**: Merchant calls `/api/payments/crypto/generate` with amount and crypto type
2. **Wallet Generation**: System generates a unique wallet address and QR code
3. **Customer Payment**: Customer sends crypto to the provided address
4. **Monitoring**: Blockchain monitor detects the transaction every 2 minutes
5. **Confirmation Tracking**: System tracks blockchain confirmations
6. **Balance Update**: Once confirmed, merchant balance is credited with fiat equivalent
7. **Notification**: Merchant receives email notification (to be implemented)

## Fee Structure

- Crypto payments: 1% fee (configurable in `payment.service.ts`)
- Fees are deducted from the fiat equivalent amount

## Security Considerations

1. **Wallet Generation**: Each payment gets a unique wallet address
2. **Private Keys**: Generated but not stored (for production, use HD wallets)
3. **Exchange Rates**: Fetched in real-time to prevent rate manipulation
4. **Confirmation Requirements**: Multiple confirmations required before crediting

## Testing

To test the crypto payment functionality:

1. Start the server: `npm run dev`
2. Generate a payment address using the API
3. Send test crypto to the address (use testnet for BTC)
4. Monitor the blockchain monitoring service logs
5. Check payment status via the status endpoint

## Production Considerations

1. **HD Wallets**: Implement hierarchical deterministic wallets for better key management
2. **Blockchain Nodes**: Run your own nodes for better reliability
3. **Rate Limiting**: Implement rate limiting on payment generation
4. **Monitoring Alerts**: Set up alerts for failed monitoring cycles
5. **Exchange Rate Backup**: Implement fallback exchange rate sources
6. **Transaction Expiry**: Implement payment expiration logic
7. **Refund Process**: Develop manual refund workflow for crypto payments

## Dependencies

```json
{
  "web3": "^4.x",
  "bitcoinjs-lib": "^6.x",
  "ecpair": "^2.x",
  "tiny-secp256k1": "^2.x",
  "qrcode": "^1.x",
  "node-cron": "^3.x",
  "axios": "^1.x"
}
```

## Monitoring Service

The blockchain monitoring service automatically starts when the server starts. It:
- Runs every 2 minutes
- Fetches exchange rates from CoinGecko
- Checks all pending crypto transactions
- Updates confirmation counts
- Credits merchant balances when confirmed

To manually control the service:
```typescript
import { blockchainMonitorService } from './services/blockchain-monitor.service';

// Start monitoring
blockchainMonitorService.startMonitoring();

// Stop monitoring
blockchainMonitorService.stopMonitoring();
```

## Future Enhancements

1. Support for more cryptocurrencies (LTC, BCH, etc.)
2. Lightning Network integration for faster Bitcoin payments
3. Smart contract integration for automated refunds
4. Multi-signature wallet support
5. Cold wallet integration for security
6. Real-time WebSocket updates for payment status
7. Automatic conversion to stablecoins
