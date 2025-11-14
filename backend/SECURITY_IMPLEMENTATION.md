# Security Features Implementation

This document describes the security features implemented for the Payment Service Platform.

## Overview

Task 19 has been completed, implementing comprehensive security features including rate limiting, security headers, and audit logging.

## Implemented Features

### 19.1 Rate Limiting and Security Middleware

#### Rate Limiting
- **Global Rate Limiting**: 100 requests per 60 seconds per IP address or authenticated user
- **Custom Throttler Guard**: Tracks requests by user ID when authenticated, falls back to IP address for unauthenticated requests
- **Technology**: `@nestjs/throttler` package

#### Security Headers (XSS Protection)
- **Helmet Integration**: Comprehensive security headers using the `helmet` package
- **Content Security Policy (CSP)**: Configured to prevent XSS attacks
- **XSS Filter**: Enabled to block reflected XSS attacks
- **MIME Type Sniffing Protection**: Prevents browsers from MIME-sniffing responses
- **Referrer Policy**: Set to `strict-origin-when-cross-origin`

#### CORS Configuration
- **Environment-based Origins**: Configurable via `CORS_ORIGIN` environment variable
- **Credentials Support**: Enabled for authenticated requests
- **Example Configuration**: `CORS_ORIGIN=http://localhost:3000,http://localhost:5173`

#### Request Validation
- **Global Validation Pipe**: Validates all incoming requests
- **Whitelist Mode**: Strips unknown properties from requests
- **Transform Mode**: Automatically transforms request data to DTOs

### 19.2 Audit Logging

#### Database Schema
Created `AuditLog` model with the following fields:
- `id`: Unique identifier
- `userId`: User who performed the action (optional)
- `userEmail`: Email of the user
- `action`: Type of action performed (enum)
- `entityType`: Type of entity affected (e.g., MerchantProfile)
- `entityId`: ID of the affected entity
- `details`: JSON field for additional context
- `ipAddress`: Client IP address
- `userAgent`: Client user agent string
- `createdAt`: Timestamp of the action

#### Audit Actions
The following actions are logged:
- `MERCHANT_APPROVED`: Admin approves a merchant account
- `MERCHANT_REJECTED`: Admin rejects a merchant account
- `BALANCE_ADDED`: Admin adds funds to merchant account
- `BALANCE_REMOVED`: Admin removes funds from merchant account
- `LOGIN_FAILED`: Failed login attempt
- `BALANCE_CHANGED`: Merchant balance changed (e.g., from payment)
- `MERCHANT_CREATED`: New merchant registration
- `MERCHANT_UPDATED`: Merchant profile updated
- `PAYMENT_RECEIVED`: Payment received by merchant
- `PAYMENT_SENT`: Payment sent by merchant

#### Audit Service
Provides methods for logging various actions:
- `logMerchantApproval()`: Logs merchant approval with admin details
- `logMerchantRejection()`: Logs merchant rejection with reason
- `logBalanceAdjustment()`: Logs manual balance adjustments by admin
- `logFailedLogin()`: Logs failed login attempts with reason
- `logBalanceChange()`: Logs balance changes from transactions
- `getAuditLogs()`: Query audit logs with filtering and pagination
- `getAuditLogById()`: Retrieve specific audit log entry

#### Integration Points

**Admin Service** (`applications/admin.service.ts`):
- Logs merchant approvals with admin ID, merchant email, and timestamp
- Logs merchant rejections with reason
- Logs balance adjustments with previous and new balance amounts

**Auth Service** (`auth/auth.service.ts`):
- Logs failed login attempts with IP address and user agent
- Implements account lockout after 3 failed attempts (15 minutes)
- Tracks login attempts in memory

**Payment Service** (`payments/payment.service.ts`):
- Logs balance changes when payments are completed
- Records transaction ID and payment method in audit trail

#### Admin Audit Log Endpoints
- `GET /api/admin/audit-logs`: List audit logs with filtering
  - Query parameters: `page`, `pageSize`, `userId`, `action`, `entityType`, `entityId`, `startDate`, `endDate`
  - Returns paginated results with total count
- `GET /api/admin/audit-logs/:id`: Get specific audit log entry

#### Security Features
- **Role-Based Access**: Only admins can access audit logs
- **JWT Authentication**: All audit endpoints require authentication
- **Indexed Queries**: Database indexes on userId, action, createdAt, and entityType/entityId for performance

## Files Created/Modified

### New Files
- `backend/apps/api/src/common/guards/custom-throttler.guard.ts`
- `backend/apps/api/src/common/utils/request.utils.ts`
- `backend/apps/api/src/modules/audit/audit.service.ts`
- `backend/apps/api/src/modules/audit/audit.controller.ts`
- `backend/apps/api/src/modules/audit/audit.module.ts`
- `backend/apps/api/src/modules/auth/guards/jwt-auth.guard.ts`
- `backend/apps/api/src/modules/auth/guards/roles.guard.ts`
- `backend/apps/api/src/modules/auth/decorators/roles.decorator.ts`
- `backend/prisma/migrations/20241112000000_add_audit_logs/migration.sql`

### Modified Files
- `backend/apps/api/src/main.ts`: Added helmet security headers
- `backend/apps/api/src/app.module.ts`: Added ThrottlerModule and CustomThrottlerGuard
- `backend/prisma/schema.prisma`: Added AuditLog model and AuditAction enum
- `backend/apps/api/src/modules/applications/admin.service.ts`: Integrated audit logging
- `backend/apps/api/src/modules/applications/applications.module.ts`: Imported AuditModule
- `backend/apps/api/src/modules/auth/auth.service.ts`: Added login validation and failed login tracking
- `backend/apps/api/src/modules/auth/auth.module.ts`: Imported AuditModule
- `backend/apps/api/src/modules/payments/payment.service.ts`: Added balance change logging
- `backend/apps/api/src/modules/payments/payments.module.ts`: Imported AuditModule
- `backend/.env.example`: Added CORS_ORIGIN configuration
- `backend/package.json`: Added @nestjs/throttler and helmet dependencies

## Requirements Satisfied

### Requirement 10.1 (Security and Authentication)
- ✅ JWT authentication with role-based access control
- ✅ Secure password hashing with bcrypt (12 rounds)

### Requirement 10.3 (Account Lockout)
- ✅ Account lockout after 3 failed login attempts
- ✅ 15-minute lockout period
- ✅ Failed login attempts logged in audit trail

### Requirement 10.5 (Data Protection)
- ✅ XSS protection headers
- ✅ CORS configuration
- ✅ Request validation and sanitization
- ✅ Rate limiting to prevent abuse

### Requirement 2.4 (Admin Action Recording)
- ✅ Admin identifier and timestamp recorded for approvals/rejections
- ✅ Comprehensive audit trail for all admin actions

### Requirement 3.3 (Balance Adjustment Tracking)
- ✅ Transaction records with admin ID, timestamp, amount, and reason
- ✅ Audit logs for all balance modifications

## Usage Examples

### Querying Audit Logs
```typescript
// Get all failed login attempts in the last 24 hours
GET /api/admin/audit-logs?action=LOGIN_FAILED&startDate=2024-11-11T00:00:00Z

// Get all actions by a specific admin
GET /api/admin/audit-logs?userId=admin-user-id

// Get all balance adjustments for a merchant
GET /api/admin/audit-logs?entityType=MerchantProfile&entityId=merchant-id&action=BALANCE_ADDED
```

### Environment Configuration
```bash
# .env file
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
```

## Testing Recommendations

1. **Rate Limiting**: Test by making more than 100 requests in 60 seconds
2. **Account Lockout**: Test by attempting 3 failed logins
3. **Audit Logging**: Verify logs are created for all tracked actions
4. **Security Headers**: Inspect response headers to verify helmet configuration
5. **CORS**: Test cross-origin requests from allowed and disallowed origins

## Future Enhancements

- Implement Redis-based rate limiting for distributed systems
- Add audit log retention policies
- Implement real-time alerts for suspicious activities
- Add IP-based blocking for repeated failed attempts
- Implement audit log export functionality
- Add more granular rate limiting per endpoint
