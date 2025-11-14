# Database Setup Guide

## Prerequisites

- PostgreSQL 12 or higher installed and running
- Node.js 18 or higher

## Initial Setup

1. **Start PostgreSQL Database**
   
   Make sure PostgreSQL is running on your system. The default configuration expects:
   - Host: localhost
   - Port: 5432
   - Database: payment_platform
   - User: postgres
   - Password: postgres

2. **Create Database**

   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create the database
   CREATE DATABASE payment_platform;
   
   # Exit psql
   \q
   ```

3. **Configure Environment Variables**

   Copy `.env.example` to `.env` and update the `DATABASE_URL` if needed:
   
   ```
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/payment_platform?schema=public"
   ```

4. **Run Migrations**

   ```bash
   npm run prisma:migrate
   ```

   This will apply all pending migrations to your database.

5. **Generate Prisma Client**

   ```bash
   npm run prisma:generate
   ```

   The Prisma Client has already been generated, but you can regenerate it anytime the schema changes.

## Database Schema

The database includes the following tables:

- **users** - User accounts (Admin and Merchant roles)
- **merchant_profiles** - Merchant business information and account details
- **transactions** - Payment transactions (incoming, outgoing, adjustments)
- **balance_adjustments** - Manual balance modifications by admins
- **crypto_transactions** - Cryptocurrency payment details
- **payment_gateway_configs** - Payment gateway credentials per merchant

## Useful Commands

```bash
# Open Prisma Studio (Database GUI)
npm run prisma:studio

# Create a new migration after schema changes
npm run prisma:migrate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# View migration status
npx prisma migrate status
```

## Migration Files

The initial migration is located at:
- `migrations/20241108000000_init/migration.sql`

This migration creates all tables, enums, indexes, and foreign key constraints.
