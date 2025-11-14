# Payment Service Platform - Design Document

## Overview

The Payment Service Provider (PSP) platform is a full-stack web application that enables merchants to accept and send payments through multiple payment gateways. The system consists of a React-based frontend with separate admin and merchant interfaces, a Node.js/Express backend API, and PostgreSQL database for data persistence.

### Technology Stack

**Frontend:**
- React 18 with TypeScript
- React Router for navigation
- TanStack Query (React Query) for data fetching and caching
- Tailwind CSS for styling
- Recharts for dashboard visualizations
- Axios for HTTP requests

**Backend:**
- Node.js with Express.js
- TypeScript
- PostgreSQL with Prisma ORM
- JWT for authentication
- Bcrypt for password hashing
- Node-cron for scheduled tasks

**Payment Integrations:**
- Stripe SDK
- Alipay SDK
- UnionPay SDK
- Cryptocurrency: Web3.js for Ethereum, Bitcoin libraries

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend Layer                       │
│  ┌──────────────────┐         ┌──────────────────┐         │
│  │  Admin Dashboard │         │ Merchant Portal  │         │
│  │   (React SPA)    │         │   (React SPA)    │         │
│  └──────────────────┘         └──────────────────┘         │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS/REST API
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend API Layer                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           Express.js REST API Server                  │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │  │
│  │  │   Auth     │  │  Merchant  │  │   Admin    │     │  │
│  │  │  Service   │  │  Service   │  │  Service   │     │  │
│  │  └────────────┘  └────────────┘  └────────────┘     │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │  │
│  │  │  Payment   │  │Transaction │  │   Webhook  │     │  │
│  │  │  Service   │  │  Service   │  │  Handler   │     │  │
│  │  └────────────┘  └────────────┘  └────────────┘     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Persistence Layer                    │
│                  PostgreSQL Database (Prisma)                │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  External Payment Gateways                   │
│    Stripe  │  Alipay  │  UnionPay  │  Crypto Networks       │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema

```mermaid
erDiagram
    User ||--o{ Transaction : creates
    User ||--o{ BalanceAdjustment : receives
    User {
        string id PK
        string email UK
        string passwordHash
        enum role
        datetime createdAt
        datetime updatedAt
    }
    
    MerchantProfile ||--|| User : extends
    MerchantProfile {
        string id PK
        string userId FK
        string businessName
        string businessType
        string contactPhone
        string address
        string bankAccountNumber
        string bankName
        decimal balance
        enum status
        datetime approvedAt
        string approvedBy
        string rejectionReason
    }
    
    Transaction {
        string id PK
        string merchantId FK
        enum type
        enum paymentMethod
        decimal amount
        decimal fee
        string currency
        enum status
        string externalTransactionId
        string recipientDetails
        string customerEmail
        json metadata
        datetime createdAt
        datetime completedAt
    }
    
    BalanceAdjustment {
        string id PK
        string merchantId FK
        string adminId FK
        decimal amount
        enum type
        string reason
        datetime createdAt
    }
    
    CryptoTransaction {
        string id PK
        string transactionId FK
        string cryptoType
        string walletAddress
        string txHash
        decimal cryptoAmount
        decimal exchangeRate
        enum confirmationStatus
        int confirmations
        datetime confirmedAt
    }
    
    PaymentGatewayConfig {
        string id PK
        string merchantId FK
        enum gateway
        json credentials
        boolean isActive
        datetime createdAt
    }
```

## Components and Interfaces

### Frontend Components

#### Admin Dashboard Components

1. **AdminLayout**
   - Navigation sidebar
   - Header with admin profile
   - Main content area

2. **MerchantApprovalList**
   - Table of pending merchant applications
   - Approve/Reject actions
   - View details modal

3. **MerchantManagement**
   - Search and filter merchants
   - View merchant details
   - Manual balance adjustment form

4. **PlatformDashboard**
   - Statistics cards (total merchants, transactions, volume)
   - Transaction volume charts
   - Recent activity feed

5. **TransactionMonitor**
   - Real-time transaction list
   - Filtering by date, merchant, payment method
   - Export functionality

#### Merchant Portal Components

1. **MerchantLayout**
   - Navigation menu
   - Header with balance display
   - Main content area

2. **RegistrationForm**
   - Multi-step form for merchant registration
   - Business information collection
   - Banking details input

3. **MerchantDashboard**
   - Balance card
   - Quick stats (today's transactions, pending payments)
   - Recent transactions list
   - Payment method status indicators

4. **PaymentReceive**
   - Generate payment link
   - QR code display for crypto
   - Payment method selection

5. **PaymentSend**
   - Recipient details form
   - Amount and payment method selection
   - Confirmation dialog

6. **TransactionHistory**
   - Paginated transaction table
   - Advanced filters
   - Export to CSV

7. **PaymentIntegration**
   - API key display
   - Integration documentation
   - Webhook configuration

### Backend API Endpoints

#### Authentication Endpoints

```
POST   /api/auth/register          - Merchant registration
POST   /api/auth/login             - User login (admin/merchant)
POST   /api/auth/logout            - User logout
GET    /api/auth/me                - Get current user profile
POST   /api/auth/refresh-token     - Refresh JWT token
```

#### Admin Endpoints

```
GET    /api/admin/merchants/pending        - Get pending merchant applications
PUT    /api/admin/merchants/:id/approve    - Approve merchant account
PUT    /api/admin/merchants/:id/reject     - Reject merchant account
GET    /api/admin/merchants                - Get all merchants with filters
GET    /api/admin/merchants/:id            - Get merchant details
POST   /api/admin/merchants/:id/adjust-balance - Add/remove funds
GET    /api/admin/dashboard/stats          - Get platform statistics
GET    /api/admin/transactions             - Get all transactions with filters
GET    /api/admin/transactions/export      - Export transactions CSV
```

#### Merchant Endpoints

```
GET    /api/merchant/profile               - Get merchant profile
PUT    /api/merchant/profile               - Update merchant profile
GET    /api/merchant/balance               - Get current balance
GET    /api/merchant/transactions          - Get merchant transactions
GET    /api/merchant/transactions/:id      - Get transaction details
GET    /api/merchant/transactions/export   - Export transactions CSV
POST   /api/merchant/dashboard/stats       - Get merchant dashboard stats
```

#### Payment Endpoints

```
POST   /api/payments/receive               - Create payment request
POST   /api/payments/send                  - Initiate outgoing payment
GET    /api/payments/:id/status            - Get payment status
POST   /api/payments/crypto/generate       - Generate crypto payment address
GET    /api/payments/methods               - Get available payment methods
```

#### Webhook Endpoints

```
POST   /api/webhooks/stripe                - Stripe webhook handler
POST   /api/webhooks/alipay                - Alipay webhook handler
POST   /api/webhooks/unionpay              - UnionPay webhook handler
POST   /api/webhooks/crypto                - Crypto payment confirmation
```

### Service Layer Architecture

#### AuthService
- User registration and validation
- Password hashing and verification
- JWT token generation and validation
- Role-based access control

#### MerchantService
- Merchant profile management
- Account status updates
- Balance queries and updates
- Merchant search and filtering

#### AdminService
- Merchant approval workflow
- Manual balance adjustments
- Platform statistics aggregation
- System-wide reporting

#### PaymentService
- Payment gateway abstraction layer
- Payment request creation
- Payment processing coordination
- Fee calculation
- Currency conversion for crypto

#### TransactionService
- Transaction record creation
- Transaction status updates
- Transaction history queries
- Transaction filtering and pagination
- CSV export generation

#### StripePaymentProvider
- Stripe API integration
- Payment intent creation
- Webhook signature verification
- Refund processing

#### AlipayPaymentProvider
- Alipay SDK integration
- Payment request generation
- Payment verification
- Callback handling

#### UnionPayPaymentProvider
- UnionPay API integration
- Payment form generation
- Transaction verification

#### CryptoPaymentProvider
- Wallet address generation
- Blockchain transaction monitoring
- Confirmation tracking
- Exchange rate fetching
- Multi-currency support (BTC, ETH, USDT)

## Data Models

### User Model
```typescript
interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: 'ADMIN' | 'MERCHANT';
  createdAt: Date;
  updatedAt: Date;
  merchantProfile?: MerchantProfile;
}
```

### MerchantProfile Model
```typescript
interface MerchantProfile {
  id: string;
  userId: string;
  businessName: string;
  businessType: string;
  contactPhone: string;
  address: string;
  bankAccountNumber: string;
  bankName: string;
  balance: number;
  status: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';
  approvedAt?: Date;
  approvedBy?: string;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Transaction Model
```typescript
interface Transaction {
  id: string;
  merchantId: string;
  type: 'INCOMING' | 'OUTGOING' | 'ADJUSTMENT';
  paymentMethod: 'STRIPE' | 'ALIPAY' | 'UNIONPAY' | 'CRYPTO';
  amount: number;
  fee: number;
  currency: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  externalTransactionId?: string;
  recipientDetails?: string;
  customerEmail?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  completedAt?: Date;
}
```

### BalanceAdjustment Model
```typescript
interface BalanceAdjustment {
  id: string;
  merchantId: string;
  adminId: string;
  amount: number;
  type: 'ADD' | 'REMOVE';
  reason: string;
  createdAt: Date;
}
```

### CryptoTransaction Model
```typescript
interface CryptoTransaction {
  id: string;
  transactionId: string;
  cryptoType: 'BTC' | 'ETH' | 'USDT';
  walletAddress: string;
  txHash?: string;
  cryptoAmount: number;
  exchangeRate: number;
  confirmationStatus: 'PENDING' | 'CONFIRMING' | 'CONFIRMED';
  confirmations: number;
  confirmedAt?: Date;
}
```

## Error Handling

### Error Response Format
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

### Error Categories

1. **Authentication Errors (401)**
   - Invalid credentials
   - Token expired
   - Insufficient permissions

2. **Validation Errors (400)**
   - Invalid input data
   - Missing required fields
   - Business rule violations

3. **Resource Errors (404)**
   - Merchant not found
   - Transaction not found

4. **Business Logic Errors (422)**
   - Insufficient balance
   - Account not approved
   - Payment gateway unavailable

5. **Server Errors (500)**
   - Database connection failures
   - External API failures
   - Unexpected errors

### Error Handling Strategy

- All API endpoints wrapped in try-catch blocks
- Custom error classes for different error types
- Centralized error handling middleware
- Detailed logging for debugging
- User-friendly error messages for frontend
- Automatic retry logic for transient failures
- Circuit breaker pattern for external API calls

## Testing Strategy

### Unit Testing

**Backend:**
- Service layer methods
- Utility functions
- Validation logic
- Fee calculation
- Currency conversion

**Frontend:**
- Component rendering
- Form validation
- Utility functions
- State management logic

### Integration Testing

**Backend:**
- API endpoint flows
- Database operations
- Authentication middleware
- Payment gateway mocks
- Webhook handlers

**Frontend:**
- User flows (registration, login, payment)
- API integration
- Form submissions
- Navigation

### End-to-End Testing

- Complete merchant registration and approval flow
- Payment reception flow
- Payment sending flow
- Admin balance adjustment flow
- Transaction history and filtering
- Export functionality

### Testing Tools

- **Backend:** Jest, Supertest
- **Frontend:** Jest, React Testing Library, Cypress
- **API Testing:** Postman/Newman
- **Load Testing:** Artillery or k6

### Test Data Strategy

- Seed scripts for development database
- Mock payment gateway responses
- Test merchant accounts with various statuses
- Sample transaction data
- Test crypto wallet addresses

## Security Considerations

### Authentication & Authorization
- JWT tokens with short expiration (15 minutes)
- Refresh token rotation
- Role-based access control (RBAC)
- Password complexity requirements
- Account lockout after failed attempts

### Data Protection
- Bcrypt for password hashing (12 rounds)
- Encryption at rest for sensitive data
- HTTPS/TLS for all communications
- Environment variables for secrets
- No sensitive data in logs

### API Security
- Rate limiting per IP and user
- CORS configuration
- Request validation and sanitization
- SQL injection prevention (Prisma ORM)
- XSS protection
- CSRF tokens for state-changing operations

### Payment Security
- PCI DSS compliance considerations
- No storage of full card numbers
- Webhook signature verification
- Idempotency keys for payments
- Transaction amount limits
- Fraud detection hooks

### Monitoring & Auditing
- Audit logs for admin actions
- Transaction logging
- Failed login attempt tracking
- Balance change tracking
- Suspicious activity alerts

## Deployment Architecture

### Environment Configuration

**Development:**
- Local PostgreSQL database
- Mock payment gateways
- Hot reload for frontend and backend

**Staging:**
- Cloud-hosted PostgreSQL
- Sandbox payment gateway accounts
- SSL certificates
- Monitoring and logging

**Production:**
- Managed PostgreSQL with replication
- Production payment gateway credentials
- CDN for frontend assets
- Load balancer
- Auto-scaling
- Comprehensive monitoring and alerting

### Infrastructure Components

- **Frontend:** Static hosting (Vercel, Netlify, or S3 + CloudFront)
- **Backend:** Container-based deployment (Docker + Kubernetes or AWS ECS)
- **Database:** Managed PostgreSQL (AWS RDS, Google Cloud SQL, or Supabase)
- **Caching:** Redis for session management and rate limiting
- **Queue:** Bull/BullMQ for async job processing
- **Monitoring:** Application performance monitoring (APM) tool
- **Logging:** Centralized logging (ELK stack or cloud service)

## Performance Optimization

### Backend Optimization
- Database query optimization with indexes
- Connection pooling
- Caching frequently accessed data (Redis)
- Pagination for large datasets
- Async processing for heavy operations
- Database read replicas for reporting

### Frontend Optimization
- Code splitting and lazy loading
- Image optimization
- Memoization of expensive computations
- Virtual scrolling for large lists
- Debouncing search inputs
- Service worker for offline capability

### API Optimization
- Response compression (gzip)
- ETags for caching
- GraphQL consideration for complex queries
- Batch API endpoints where appropriate
- WebSocket for real-time updates

## Scalability Considerations

- Horizontal scaling of API servers
- Database sharding strategy for high volume
- Message queue for async operations
- Microservices architecture for future growth
- Event-driven architecture for payment processing
- Multi-region deployment for global reach
