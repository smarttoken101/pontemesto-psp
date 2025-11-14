# Database Setup Documentation

## Overview

This document provides comprehensive instructions for setting up the PostgreSQL database with Prisma ORM for the Payment Service Platform.

## Database Schema Summary

The platform uses the following data models:

### Core Models

1. **User** - Authentication and user management
   - Supports ADMIN and MERCHANT roles
   - Stores hashed passwords
   - Links to merchant profiles

2. **MerchantProfile** - Merchant business information
   - Business details (name, type, contact)
   - Banking information
   - Account balance (Decimal 15,2)
   - Status tracking (PENDING, ACTIVE, REJECTED, SUSPENDED)
   - Approval workflow fields

3. **Transaction** - Payment records
   - Supports INCOMING, OUTGOING, and ADJUSTMENT types
   - Multiple payment methods (STRIPE, ALIPAY, UNIONPAY, CRYPTO)
   - Status tracking (PENDING, PROCESSING, COMPLETED, FAILED, REFUNDED)
   - Fee calculation and currency support
   - Metadata storage (JSON)

4. **BalanceAdjustment** - Manual balance modifications
   - Admin-initiated balance changes
   - ADD or REMOVE operations
   - Audit trail with reason and timestamp

5. **CryptoTransaction** - Cryptocurrency payment details
   - Supports BTC, ETH, USDT
   - Blockchain confirmation tracking
   - Exchange rate recording
   - Transaction hash storage

6. **PaymentGatewayConfig** - Payment gateway credentials
   - Per-merchant gateway configuration
   - Encrypted credentials storage (JSON)
   - Active/inactive status

## Prerequisites

### Required Software

- **PostgreSQL** 12 or higher
- **Node.js** 18 or higher
- **npm** or **yarn**

### Installation

#### Windows (PostgreSQL)

1. Download from https://www.postgresql.org/download/windows/
2. Run the installer
3. Set password for postgres user
4. Default port: 5432

#### macOS (PostgreSQL)

```bash
# Using Homebrew
brew install postgresql@15
brew services start postgresql@15
```

#### Linux (PostgreSQL)

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## Setup Steps

### 1. Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE payment_platform;

# Verify
\l

# Exit
\q
```

### 2. Configure Environment

The `.env` file has been created with default values. Update if needed:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/payment_platform?schema=public"
```

**Connection String Format:**
```
postgresql://[user]:[password]@[host]:[port]/[database]?schema=public
```

### 3. Run Migrations

Apply the database schema:

```bash
cd backend
npm run prisma:migrate
```

This will:
- Create all tables
- Set up enums
- Create indexes
- Establish foreign key relationships

### 4. Verify Setup

Run the setup verification script:

```bash
npm run db:setup
```

Expected output:
```
🔍 Checking database connection...
✅ Database connection successful!
📊 Current user count: 0
📊 Current merchant count: 0

✨ Database is ready to use!
```

### 5. Generate Prisma Client

The Prisma Client has already been generated. To regenerate:

```bash
npm run prisma:generate
```

## Database Management

### View Data with Prisma Studio

Prisma Studio provides a GUI for viewing and editing data:

```bash
npm run prisma:studio
```

Opens at: http://localhost:5555

### Migration Commands

```bash
# Create new migration after schema changes
npm run prisma:migrate

# View migration status
npx prisma migrate status

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Deploy migrations (production)
npx prisma migrate deploy
```

### Backup and Restore

#### Backup

```bash
pg_dump -U postgres payment_platform > backup.sql
```

#### Restore

```bash
psql -U postgres payment_platform < backup.sql
```

## Schema Details

### Indexes

The schema includes indexes for optimal query performance:

- `users.email` - Unique index for authentication
- `merchant_profiles.userId` - Unique index for one-to-one relationship
- `transactions.merchantId` - For merchant transaction queries
- `transactions.status` - For status filtering
- `transactions.createdAt` - For date range queries
- `balance_adjustments.merchantId` - For merchant adjustment history
- `balance_adjustments.adminId` - For admin action tracking
- `crypto_transactions.txHash` - For blockchain verification

### Foreign Key Relationships

- `MerchantProfile.userId` → `User.id` (CASCADE delete)
- `Transaction.merchantId` → `MerchantProfile.id` (CASCADE delete)
- `BalanceAdjustment.merchantId` → `MerchantProfile.id` (CASCADE delete)
- `BalanceAdjustment.adminId` → `User.id`
- `CryptoTransaction.transactionId` → `Transaction.id` (CASCADE delete)
- `PaymentGatewayConfig.merchantId` → `MerchantProfile.id` (CASCADE delete)

### Data Types

- **IDs**: UUID (text)
- **Timestamps**: TIMESTAMP(3) with timezone
- **Money**: DECIMAL(15,2) for fiat, DECIMAL(20,8) for crypto
- **JSON**: JSONB for metadata and credentials
- **Enums**: PostgreSQL native enums for type safety

## Troubleshooting

### Connection Issues

**Error: Can't reach database server**

1. Check PostgreSQL is running:
   ```bash
   # Windows
   services.msc (look for postgresql)
   
   # macOS
   brew services list
   
   # Linux
   sudo systemctl status postgresql
   ```

2. Verify connection details in `.env`
3. Test connection:
   ```bash
   psql -U postgres -d payment_platform
   ```

### Migration Errors

**Error: Database already exists**

If you need to start fresh:
```bash
npx prisma migrate reset
```

**Error: Migration failed**

1. Check PostgreSQL logs
2. Verify user permissions
3. Ensure database is not in use

### Permission Issues

Grant necessary permissions:

```sql
-- Connect as postgres
psql -U postgres

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE payment_platform TO your_user;
```

## Security Considerations

1. **Never commit `.env` file** - Contains sensitive credentials
2. **Use strong passwords** - For database users
3. **Limit database access** - Only from application servers
4. **Regular backups** - Automated backup strategy
5. **Encrypt sensitive data** - Use PostgreSQL encryption features
6. **Monitor access** - Enable PostgreSQL logging

## Production Deployment

### Environment Variables

Set in production environment:

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public&sslmode=require"
```

### SSL/TLS

Enable SSL for production:

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public&sslmode=require&sslcert=/path/to/cert&sslkey=/path/to/key"
```

### Connection Pooling

Configure in `schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  shadowDatabaseUrl = env("SHADOW_DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}
```

### Migration Strategy

1. Test migrations in staging
2. Backup production database
3. Run migrations during low-traffic period
4. Use `prisma migrate deploy` (not `dev`)
5. Monitor application logs

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)
- [Prisma Client API](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)

## Support

For issues or questions:
1. Check Prisma logs: `npx prisma --help`
2. Review PostgreSQL logs
3. Consult team documentation
4. Contact database administrator
