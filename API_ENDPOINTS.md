# PONTEMESTO API Endpoints

This document lists all available API endpoints for the PONTEMESTO Payment Service Provider platform.

## Base URL
- Development: `http://localhost:3001/api`
- Production: (To be configured)

## Authentication

All endpoints except `/auth/register` and `/auth/login` require a JWT Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## Auth Endpoints

### POST `/api/auth/register`
Register a new merchant account.

**Request Body:**
```json
{
  "email": "merchant@example.com",
  "password": "securepassword123",
  "businessName": "My Business Inc.",
  "businessType": "Retail",
  "contactPhone": "+1234567890",
  "address": "123 Main St, City, Country",
  "bankAccountNumber": "1234567890",
  "bankName": "Bank Name"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Merchant registered successfully. Please wait for admin approval.",
  "data": {
    "id": "user-id",
    "email": "merchant@example.com",
    "merchantProfile": {
      "id": "profile-id",
      "businessName": "My Business Inc.",
      "status": "PENDING"
    }
  }
}
```

### POST `/api/auth/login`
Login and receive JWT tokens.

**Request Body:**
```json
{
  "email": "merchant@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "jwt-access-token",
    "refreshToken": "jwt-refresh-token",
    "user": {
      "id": "user-id",
      "email": "merchant@example.com",
      "role": "MERCHANT",
      "merchantProfile": {
        "id": "profile-id",
        "businessName": "My Business Inc.",
        "status": "ACTIVE",
        "balance": "0.00"
      }
    }
  }
}
```

### GET `/api/auth/me`
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user-id",
    "email": "user@example.com",
    "role": "MERCHANT",
    "merchantProfile": {
      "id": "profile-id",
      "businessName": "My Business Inc.",
      "businessType": "Retail",
      "status": "ACTIVE",
      "balance": "1234.56"
    }
  }
}
```

### POST `/api/auth/refresh`
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "jwt-refresh-token"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "new-jwt-access-token"
  }
}
```

---

## Merchant Endpoints

All merchant endpoints require `MERCHANT` role.

### GET `/api/merchants/me`
Get merchant profile.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "profile-id",
    "businessName": "My Business Inc.",
    "businessType": "Retail",
    "contactPhone": "+1234567890",
    "address": "123 Main St",
    "balance": "1234.56",
    "status": "ACTIVE",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### GET `/api/merchants/me/dashboard`
Get merchant dashboard statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": "1234.56",
    "businessName": "My Business Inc.",
    "status": "ACTIVE",
    "todayTransactions": 15,
    "todayVolume": "2500.75",
    "pendingPayments": 3,
    "pendingAmount": "500.00"
  }
}
```

### GET `/api/merchants/me/transactions`
Get merchant transaction history.

**Query Parameters:**
- `status` (optional): Filter by status (PENDING, COMPLETED, FAILED, etc.)
- `type` (optional): Filter by type (INCOMING, OUTGOING, ADJUSTMENT)
- `paymentMethod` (optional): Filter by payment method (STRIPE, ALIPAY, UNIONPAY, CRYPTO)
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 20): Items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "txn-id",
        "type": "INCOMING",
        "paymentMethod": "STRIPE",
        "amount": "150.00",
        "status": "COMPLETED",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "description": "Payment received"
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

### GET `/api/merchants/me/balance`
Get current balance.

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": "1234.56",
    "currency": "USD"
  }
}
```

---

## Payment Endpoints

All payment endpoints require `MERCHANT` role.

### POST `/api/payments/receive`
Generate a payment link to receive payments.

**Request Body:**
```json
{
  "amount": 100.00,
  "paymentMethod": "STRIPE",
  "description": "Payment for services",
  "customerEmail": "customer@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment link generated successfully",
  "data": {
    "transactionId": "txn-id",
    "paymentLink": "https://pontemesto.com/pay/txn-id",
    "amount": "100.00",
    "paymentMethod": "STRIPE",
    "status": "PENDING"
  }
}
```

### POST `/api/payments/send`
Send a payment to another recipient.

**Request Body:**
```json
{
  "recipientEmail": "recipient@example.com",
  "amount": 50.00,
  "paymentMethod": "STRIPE",
  "description": "Payment for services rendered"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment initiated successfully",
  "data": {
    "transactionId": "txn-id",
    "amount": "50.00",
    "recipientEmail": "recipient@example.com",
    "status": "PENDING"
  }
}
```

---

## Admin Endpoints

All admin endpoints require `ADMIN` role.

### GET `/api/admin/dashboard/stats`
Get platform statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalMerchants": 150,
    "activeMerchants": 120,
    "pendingApprovals": 10,
    "rejectedMerchants": 20,
    "totalTransactions": 5000,
    "transactionVolume": "1000000.00"
  }
}
```

### GET `/api/admin/applications`
Get all pending merchant applications.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "profile-id",
      "businessName": "New Business Inc.",
      "businessType": "Retail",
      "email": "merchant@example.com",
      "contactPhone": "+1234567890",
      "address": "123 Main St",
      "bankAccountNumber": "1234567890",
      "bankName": "Bank Name",
      "status": "PENDING",
      "submittedAt": "2024-01-01T00:00:00.000Z",
      "user": {
        "email": "merchant@example.com"
      }
    }
  ]
}
```

### POST `/api/admin/applications/:id/approve`
Approve a merchant application.

**Response:**
```json
{
  "success": true,
  "message": "Merchant application approved successfully",
  "data": {
    "id": "profile-id",
    "businessName": "New Business Inc.",
    "status": "ACTIVE"
  }
}
```

### POST `/api/admin/applications/:id/reject`
Reject a merchant application.

**Request Body:**
```json
{
  "reason": "Incomplete documentation provided"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Merchant application rejected",
  "data": {
    "id": "profile-id",
    "businessName": "New Business Inc.",
    "status": "REJECTED"
  }
}
```

### GET `/api/admin/merchants`
Get all merchants with pagination and filters.

**Query Parameters:**
- `search` (optional): Search by business name or email
- `status` (optional): Filter by status (ACTIVE, PENDING, REJECTED, SUSPENDED)
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 10): Items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "merchants": [
      {
        "id": "profile-id",
        "businessName": "My Business Inc.",
        "businessType": "Retail",
        "balance": "1234.56",
        "status": "ACTIVE",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "user": {
          "email": "merchant@example.com"
        }
      }
    ],
    "total": 150,
    "page": 1,
    "limit": 10,
    "totalPages": 15
  }
}
```

### GET `/api/admin/merchants/:id`
Get merchant details.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "profile-id",
    "businessName": "My Business Inc.",
    "businessType": "Retail",
    "contactPhone": "+1234567890",
    "address": "123 Main St",
    "bankAccountNumber": "1234567890",
    "bankName": "Bank Name",
    "balance": "1234.56",
    "status": "ACTIVE",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "user": {
      "email": "merchant@example.com"
    }
  }
}
```

### POST `/api/admin/merchants/:id/balance`
Adjust merchant balance (add or remove funds).

**Request Body:**
```json
{
  "type": "ADD",
  "amount": 100.00,
  "reason": "Manual balance adjustment for promotional credit"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Balance added successfully",
  "data": {
    "merchantId": "profile-id",
    "newBalance": "1334.56",
    "adjustment": {
      "id": "adjustment-id",
      "type": "ADD",
      "amount": "100.00",
      "reason": "Manual balance adjustment for promotional credit"
    }
  }
}
```

### GET `/api/admin/transactions`
Get all platform transactions with filters.

**Query Parameters:**
- `status` (optional): Filter by status
- `paymentMethod` (optional): Filter by payment method
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 50): Items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "txn-id",
        "merchantId": "profile-id",
        "type": "INCOMING",
        "paymentMethod": "STRIPE",
        "amount": "150.00",
        "status": "COMPLETED",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "merchant": {
          "businessName": "My Business Inc."
        }
      }
    ],
    "total": 5000,
    "page": 1,
    "limit": 50,
    "totalPages": 100
  }
}
```

---

## Health Check

### GET `/api/health`
Health check endpoint (no authentication required).

**Response:**
```json
{
  "status": "ok",
  "service": "pontemesto-api",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "statusCode": 400,
  "message": "Error message here",
  "error": "Bad Request"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error


