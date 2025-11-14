# Test Credentials for PONTEMESTO Platform

## Overview

This document contains the test user credentials that will be created when you run the seed script.

## Prerequisites

Before you can use these credentials, you need to:

1. **Set up PostgreSQL database**
   - Install PostgreSQL (if not already installed)
   - Create a database (e.g., `payment_platform`)
   - Set `DATABASE_URL` in your `.env` file

2. **Run database migrations**
   ```bash
   cd backend
   npm run prisma:migrate
   ```

3. **Seed test users**
   ```bash
   cd backend
   npm run seed:users
   ```

## Test User Credentials

### 🔐 Admin User

**Email:** `admin@pontemesto.com`  
**Password:** `admin123`  
**Role:** `ADMIN`  
**Access:** Admin Console (`/admin`)

**Capabilities:**
- Approve/reject merchant applications
- Review compliance documents
- Manage merchant balances (add/remove funds)
- View all transactions
- Access audit logs

---

### 💼 Merchant User (Active)

**Email:** `merchant@pontemesto.com`  
**Password:** `merchant123`  
**Role:** `MERCHANT`  
**Status:** `ACTIVE`  
**Access:** Merchant Portal (`/merchant`)

**Profile Details:**
- Business Name: Test Merchant Inc.
- Business Type: E-commerce
- Starting Balance: $10,000.00
- Status: ACTIVE (ready to use immediately)

**Capabilities:**
- View account balance
- Process payments
- Request payouts
- View transaction history
- Manage payment gateway integrations

---

### ⏳ Merchant User (Pending Approval)

**Email:** `pending@pontemesto.com`  
**Password:** `merchant123`  
**Role:** `MERCHANT`  
**Status:** `PENDING`  
**Access:** Merchant Portal (`/merchant`) - Limited

**Profile Details:**
- Business Name: Pending Business LLC
- Business Type: Retail
- Starting Balance: $0.00
- Status: PENDING (requires admin approval)

**Note:** This account is created in PENDING status to demonstrate the approval workflow. An admin user must approve this merchant before they can fully use the platform.

---

## Quick Start Guide

### Step 1: Set up Database

1. Make sure PostgreSQL is running
2. Create a `.env` file in the `backend` directory:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/payment_platform"
   JWT_ACCESS_SECRET="your-secret-key-here"
   JWT_REFRESH_SECRET="your-refresh-secret-here"
   ```

### Step 2: Run Migrations

```bash
cd backend
npm run prisma:migrate
```

### Step 3: Seed Test Users

```bash
cd backend
npm run seed:users
```

### Step 4: Start the Application

```bash
# From root directory
npm run dev
```

### Step 5: Login

1. Open http://localhost:3000
2. Click "Login" in the navigation
3. Use one of the credentials above

---

## Security Notes

⚠️ **IMPORTANT:** These are test credentials only!

- These credentials are for **development and testing purposes only**
- **DO NOT** use these credentials in production
- **DO NOT** commit these credentials to version control
- Change all passwords before deploying to production
- Use strong, unique passwords in production environments

---

## Troubleshooting

### Database Connection Error

If you see `Can't reach database server at localhost:5432`:

1. Check if PostgreSQL is running:
   ```bash
   # Windows
   Get-Service postgresql*
   
   # macOS/Linux
   sudo systemctl status postgresql
   ```

2. Verify your `DATABASE_URL` in `.env` is correct

3. Test connection:
   ```bash
   cd backend
   npm run db:setup
   ```

### User Already Exists

If you see "user already exists" messages:
- The seed script will skip creating duplicate users
- You can delete existing users via Prisma Studio:
  ```bash
  cd backend
  npm run prisma:studio
  ```

### Password Not Working

If login fails:
1. Make sure you ran the seed script successfully
2. Check that the database connection is working
3. Verify you're using the exact email and password (case-sensitive)

---

## Additional Resources

- [Database Setup Guide](backend/DATABASE_SETUP.md)
- [Prisma Studio](https://www.prisma.io/studio) - Visual database browser
- [API Documentation](backend/README.md)

