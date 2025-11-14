# Docker Deployment Guide

This guide explains how to deploy the Payment Service Platform using Docker and Docker Compose.

## Prerequisites

- Docker Engine 20.10 or higher
- Docker Compose 2.0 or higher
- At least 4GB of available RAM
- At least 10GB of available disk space

## Quick Start

### 1. Environment Configuration

Copy the environment template and configure your variables:

```bash
cp .env.docker .env
```

Edit `.env` and update the following critical values:
- `JWT_SECRET` and `JWT_REFRESH_SECRET` - Use strong random strings
- `POSTGRES_PASSWORD` and `REDIS_PASSWORD` - Use secure passwords
- Payment gateway credentials (Stripe, Alipay, UnionPay)
- Email service credentials (SendGrid API key)
- Cryptocurrency RPC URLs

### 2. Start Services (Production)

Build and start all services:

```bash
docker-compose up -d
```

This will start:
- PostgreSQL database on port 5432
- Redis cache on port 6379
- Backend API on port 3001
- Frontend application on port 3000

### 3. Start Services (Development)

For development with hot-reload:

```bash
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

### 4. Initialize Database

The database migrations will run automatically when the backend starts. To manually run migrations:

```bash
docker-compose exec backend npx prisma migrate deploy
```

To seed the database with initial data:

```bash
docker-compose exec backend npm run db:setup
```

## Service Management

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
docker-compose logs -f redis
```

### Stop Services

```bash
docker-compose down
```

### Stop and Remove Volumes (WARNING: This deletes all data)

```bash
docker-compose down -v
```

### Restart a Service

```bash
docker-compose restart backend
```

### Rebuild Services

After code changes:

```bash
docker-compose up -d --build
```

## Health Checks

All services include health checks:

- **Backend**: `http://localhost:3001/health`
- **Frontend**: `http://localhost:3000/api/health`
- **PostgreSQL**: Automatic via `pg_isready`
- **Redis**: Automatic via `redis-cli ping`

Check service health:

```bash
docker-compose ps
```

## Database Management

### Access PostgreSQL

```bash
docker-compose exec postgres psql -U payment_user -d payment_platform
```

### Backup Database

```bash
docker-compose exec postgres pg_dump -U payment_user payment_platform > backup.sql
```

### Restore Database

```bash
docker-compose exec -T postgres psql -U payment_user payment_platform < backup.sql
```

### Run Prisma Studio

```bash
docker-compose exec backend npx prisma studio
```

Access at: `http://localhost:5555`

## Redis Management

### Access Redis CLI

```bash
docker-compose exec redis redis-cli -a redis_password
```

### Clear Redis Cache

```bash
docker-compose exec redis redis-cli -a redis_password FLUSHALL
```

## Troubleshooting

### Backend Won't Start

1. Check database connection:
```bash
docker-compose logs postgres
docker-compose exec backend npx prisma db push
```

2. Verify environment variables:
```bash
docker-compose exec backend env | grep DATABASE_URL
```

### Frontend Build Fails

1. Clear Next.js cache:
```bash
docker-compose exec frontend rm -rf .next
docker-compose restart frontend
```

2. Rebuild with no cache:
```bash
docker-compose build --no-cache frontend
```

### Port Conflicts

If ports are already in use, update `.env`:

```env
BACKEND_PORT=3002
FRONTEND_PORT=3001
POSTGRES_PORT=5433
REDIS_PORT=6380
```

### Permission Issues

If you encounter permission errors:

```bash
sudo chown -R $USER:$USER .
```

## Production Deployment

### Security Checklist

- [ ] Change all default passwords in `.env`
- [ ] Use strong JWT secrets (minimum 32 characters)
- [ ] Enable SSL/TLS (see below)
- [ ] Configure firewall rules
- [ ] Set up monitoring and logging
- [ ] Enable automated backups
- [ ] Review CORS origins
- [ ] Update rate limiting settings

### SSL/TLS Configuration

For production, use a reverse proxy (Nginx or Traefik) with SSL certificates:

1. Install Certbot for Let's Encrypt certificates
2. Configure Nginx as reverse proxy
3. Update `CORS_ORIGIN` and webhook URLs in `.env`

Example Nginx configuration:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Monitoring

Consider adding monitoring services to `docker-compose.yml`:

- **Prometheus** - Metrics collection
- **Grafana** - Metrics visualization
- **Loki** - Log aggregation
- **Jaeger** - Distributed tracing

### Scaling

To scale services horizontally:

```bash
docker-compose up -d --scale backend=3
```

Note: You'll need a load balancer (Nginx, HAProxy, or Traefik) to distribute traffic.

## Development Workflow

### Hot Reload

Development mode includes hot-reload for both frontend and backend:

```bash
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

### Running Tests

```bash
# Backend tests
docker-compose exec backend npm test

# Frontend tests
docker-compose exec frontend npm test
```

### Code Linting

```bash
# Backend
docker-compose exec backend npm run lint

# Frontend
docker-compose exec frontend npm run lint
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker images
        run: docker-compose build
      
      - name: Run tests
        run: |
          docker-compose up -d postgres redis
          docker-compose run backend npm test
          docker-compose run frontend npm test
      
      - name: Push to registry
        run: |
          docker tag payment-platform-backend:latest registry.example.com/backend:latest
          docker push registry.example.com/backend:latest
```

## Resource Requirements

### Minimum Requirements

- **CPU**: 2 cores
- **RAM**: 4GB
- **Disk**: 10GB

### Recommended for Production

- **CPU**: 4+ cores
- **RAM**: 8GB+
- **Disk**: 50GB+ SSD

## Support

For issues or questions:
1. Check logs: `docker-compose logs -f`
2. Verify environment variables
3. Ensure all services are healthy: `docker-compose ps`
4. Review this documentation

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [NestJS Docker Guide](https://docs.nestjs.com/recipes/docker)
- [Next.js Docker Guide](https://nextjs.org/docs/deployment#docker-image)
