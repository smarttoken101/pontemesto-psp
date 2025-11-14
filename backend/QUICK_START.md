# Quick Start Guide - Backend Setup

## ✅ Completed Setup

The following has been configured and is ready to use:

1. ✅ **Prisma Schema** - All 6 models defined (User, MerchantProfile, Transaction, BalanceAdjustment, CryptoTransaction, PaymentGatewayConfig)
2. ✅ **Database Configuration** - PostgreSQL connection configured
3. ✅ **Initial Migration** - Migration files created and ready to apply
4. ✅ **Prisma Client** - Generated and available for use

## 🚀 Next Steps

### 1. Start PostgreSQL Database

Make sure PostgreSQL is running on your system:

```bash
# Check if PostgreSQL is running
# Windows: Check Services
# macOS: brew services list
# Linux: sudo systemctl status postgresql
```

### 2. Create Database

```bash
psql -U postgres
CREATE DATABASE payment_platform;
\q
```

### 3. Apply Migrations

```bash
npm run prisma:migrate
```

### 4. Verify Setup

```bash
npm run db:setup
```

### 5. Start Development Server

```bash
npm run dev
```

## 📚 Documentation

- **Detailed Setup**: See `DATABASE_SETUP.md`
- **Prisma Guide**: See `prisma/README.md`
- **Environment Config**: See `.env.example`

## 🔧 Useful Commands

```bash
# View database in GUI
npm run prisma:studio

# Regenerate Prisma Client
npm run prisma:generate

# Check migration status
npx prisma migrate status

# Reset database (WARNING: deletes data)
npx prisma migrate reset
```

## 📊 Database Schema Overview

### Models
- **User** - Admin and Merchant authentication
- **MerchantProfile** - Business information and balance
- **Transaction** - Payment records (incoming/outgoing)
- **BalanceAdjustment** - Manual balance changes by admin
- **CryptoTransaction** - Cryptocurrency payment details
- **PaymentGatewayConfig** - Payment gateway credentials

### Payment Methods Supported
- Stripe
- Alipay
- UnionPay
- Cryptocurrency (BTC, ETH, USDT)

## ⚠️ Important Notes

1. The `.env` file has been created with default values
2. Update `DATABASE_URL` if your PostgreSQL credentials differ
3. Never commit `.env` to version control
4. The migration is ready but requires a running database to apply

## 🐛 Troubleshooting

**Can't connect to database?**
- Ensure PostgreSQL is running
- Check credentials in `.env`
- Verify database exists

**Migration fails?**
- Check PostgreSQL logs
- Verify user permissions
- Ensure port 5432 is not blocked

**Need help?**
- See `DATABASE_SETUP.md` for detailed troubleshooting
- Check Prisma documentation: https://www.prisma.io/docs
