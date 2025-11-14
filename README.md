# Payment Service Platform

A Payment Service Provider (PSP) platform that enables merchants to accept payments through multiple payment methods including Alipay, UnionPay, Stripe, and cryptocurrency.

## Project Structure

```
payment-service-platform/
├── backend/          # Node.js + Express + TypeScript backend
├── frontend/         # React + TypeScript + Vite frontend
└── package.json      # Root package.json for monorepo
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+

### Installation

```bash
# Install dependencies
npm install

# Setup backend environment
cd backend
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
npm run prisma:migrate

# Return to root
cd ..
```

### Development

```bash
# Run both frontend and backend in development mode
npm run dev

# Or run them separately
npm run dev:backend
npm run dev:frontend
```

### Build

```bash
# Build both frontend and backend
npm run build
```

## Tech Stack

### Backend
- Node.js with Express.js
- TypeScript
- PostgreSQL with Prisma ORM
- JWT for authentication
- Bcrypt for password hashing

### Frontend
- React 18 with TypeScript
- Vite
- TanStack Query (React Query)
- Tailwind CSS
- React Router

## Deployment

### Docker Deployment

The platform includes comprehensive Docker support for both development and production environments.

#### Quick Start with Docker

```bash
# Copy environment template
cp .env.docker .env

# Edit .env with your configuration
nano .env

# Start all services
docker-compose up -d

# Initialize database
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npm run db:setup
```

#### Production Deployment

For production deployment with SSL, monitoring, and optimizations:

```bash
# Use production configuration
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Optional: Add monitoring stack
docker-compose -f docker-compose.yml -f docker-compose.prod.yml -f docker-compose.monitoring.yml up -d
```

### Documentation

- **[Docker Deployment Guide](DOCKER_DEPLOYMENT.md)** - Complete guide for Docker-based deployment
- **[Production Deployment Guide](PRODUCTION_DEPLOYMENT.md)** - Step-by-step production deployment instructions
- **[Deployment Checklist](DEPLOYMENT_CHECKLIST.md)** - Comprehensive checklist for deployment verification

### Key Features

- **Multi-stage Docker builds** for optimized image sizes
- **PostgreSQL** with connection pooling and optimizations
- **Redis** for caching and rate limiting
- **Nginx** reverse proxy with SSL/TLS support
- **Automated backups** with S3 integration
- **Health checks** for all services
- **Monitoring stack** (Prometheus, Grafana, Loki) - optional
- **Log aggregation** and rotation
- **Security hardening** with rate limiting and security headers

### Environment Variables

Key environment variables to configure:

- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - JWT signing secret
- `STRIPE_SECRET_KEY` - Stripe API key
- `SENDGRID_API_KEY` - SendGrid API key
- `ETHEREUM_RPC_URL` - Ethereum RPC endpoint

See `.env.docker` or `.env.production` for complete list.

## License

Proprietary
