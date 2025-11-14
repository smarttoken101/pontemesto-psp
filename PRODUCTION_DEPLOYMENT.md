# Production Deployment Guide

This guide provides step-by-step instructions for deploying the Payment Service Platform to production.

## Prerequisites

### System Requirements

- **Operating System**: Ubuntu 20.04 LTS or later (recommended)
- **CPU**: 4+ cores
- **RAM**: 8GB minimum, 16GB recommended
- **Disk**: 50GB+ SSD storage
- **Network**: Static IP address and domain name

### Software Requirements

- Docker Engine 20.10+
- Docker Compose 2.0+
- Git
- OpenSSL
- AWS CLI (for S3 backups, optional)

## Pre-Deployment Checklist

- [ ] Domain name configured and DNS records set up
- [ ] SSL/TLS certificates obtained (Let's Encrypt recommended)
- [ ] Payment gateway accounts created (Stripe, Alipay, UnionPay)
- [ ] Email service configured (SendGrid account)
- [ ] Cryptocurrency RPC endpoints configured
- [ ] Backup storage configured (S3 bucket or local)
- [ ] Monitoring tools set up (optional but recommended)

## Step 1: Server Setup

### 1.1 Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### 1.2 Install Docker

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version
```

### 1.3 Configure Firewall

```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
```

## Step 2: SSL/TLS Certificate Setup

### Option A: Let's Encrypt (Recommended)

```bash
# Install Certbot
sudo apt install certbot -y

# Obtain certificate (replace with your domain)
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Certificates will be saved to:
# /etc/letsencrypt/live/yourdomain.com/fullchain.pem
# /etc/letsencrypt/live/yourdomain.com/privkey.pem
```

### Option B: Custom Certificate

Place your SSL certificate files in the `nginx/ssl/` directory:
- `fullchain.pem` - Full certificate chain
- `privkey.pem` - Private key

## Step 3: Application Deployment

### 3.1 Clone Repository

```bash
cd /opt
sudo git clone https://github.com/yourusername/payment-service-platform.git
cd payment-service-platform
```

### 3.2 Configure Environment Variables

```bash
# Copy production environment template
cp .env.production .env

# Edit environment variables
nano .env
```

**Critical variables to update:**

```env
# Strong passwords (use: openssl rand -base64 32)
POSTGRES_PASSWORD=<strong-password>
REDIS_PASSWORD=<strong-password>

# JWT secrets (use: openssl rand -base64 64)
JWT_SECRET=<strong-random-string>
JWT_REFRESH_SECRET=<different-strong-random-string>

# Domain configuration
DOMAIN=yourdomain.com
API_DOMAIN=api.yourdomain.com
CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# Payment gateway credentials (production keys)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email configuration
SENDGRID_API_KEY=SG....
EMAIL_FROM=noreply@yourdomain.com

# Cryptocurrency (mainnet)
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/your-project-id
BTC_NETWORK=mainnet
```

### 3.3 Configure Nginx

Update domain names in `nginx/conf.d/default.conf`:

```bash
nano nginx/conf.d/default.conf
```

Replace `yourdomain.com` and `api.yourdomain.com` with your actual domains.

### 3.4 Copy SSL Certificates

```bash
# Create SSL directory
mkdir -p nginx/ssl

# Copy Let's Encrypt certificates
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem nginx/ssl/

# Set permissions
sudo chown -R $USER:$USER nginx/ssl
chmod 600 nginx/ssl/privkey.pem
```

### 3.5 Build and Start Services

```bash
# Build images
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Check service status
docker-compose ps
```

### 3.6 Initialize Database

```bash
# Run database migrations
docker-compose exec backend npx prisma migrate deploy

# Seed initial data (admin user, etc.)
docker-compose exec backend npm run db:setup
```

## Step 4: Verify Deployment

### 4.1 Check Service Health

```bash
# Check all services are running
docker-compose ps

# Check logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f nginx
```

### 4.2 Test Endpoints

```bash
# Test backend API
curl https://api.yourdomain.com/health

# Test frontend
curl https://yourdomain.com

# Test SSL
curl -I https://yourdomain.com
```

### 4.3 Access Application

- Frontend: https://yourdomain.com
- Backend API: https://api.yourdomain.com
- Admin Dashboard: https://yourdomain.com/admin

## Step 5: Configure Monitoring (Optional)

### 5.1 Start Monitoring Stack

```bash
# Set Grafana admin password
export GRAFANA_ADMIN_PASSWORD=$(openssl rand -base64 32)
echo "Grafana Password: $GRAFANA_ADMIN_PASSWORD" >> ~/grafana-credentials.txt

# Start monitoring services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml -f docker-compose.monitoring.yml up -d

# Access Grafana
# URL: http://your-server-ip:3002
# Username: admin
# Password: (from ~/grafana-credentials.txt)
```

### 5.2 Configure Dashboards

1. Log in to Grafana
2. Add Prometheus data source: http://prometheus:9090
3. Add Loki data source: http://loki:3100
4. Import pre-built dashboards for Docker, Node.js, PostgreSQL

## Step 6: Configure Automated Backups

### 6.1 Set Up Backup Script

```bash
# Make backup script executable
chmod +x scripts/backup-database.sh

# Test backup
./scripts/backup-database.sh
```

### 6.2 Configure Cron Job

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * cd /opt/payment-service-platform && ./scripts/backup-database.sh >> /var/log/db-backup.log 2>&1
```

### 6.3 Configure S3 Backup (Optional)

```bash
# Install AWS CLI
sudo apt install awscli -y

# Configure AWS credentials
aws configure

# Update .env with S3 settings
BACKUP_ENABLED=true
BACKUP_S3_BUCKET=your-backup-bucket
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
```

## Step 7: SSL Certificate Auto-Renewal

### 7.1 Configure Certbot Auto-Renewal

```bash
# Test renewal
sudo certbot renew --dry-run

# Certbot automatically sets up a cron job
# Verify it exists
sudo systemctl status certbot.timer
```

### 7.2 Post-Renewal Hook

Create a script to reload Nginx after certificate renewal:

```bash
sudo nano /etc/letsencrypt/renewal-hooks/post/reload-nginx.sh
```

Add:

```bash
#!/bin/bash
cd /opt/payment-service-platform
cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem nginx/ssl/
cp /etc/letsencrypt/live/yourdomain.com/privkey.pem nginx/ssl/
docker-compose restart nginx
```

Make executable:

```bash
sudo chmod +x /etc/letsencrypt/renewal-hooks/post/reload-nginx.sh
```

## Step 8: Security Hardening

### 8.1 Enable Automatic Security Updates

```bash
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure -plow unattended-upgrades
```

### 8.2 Configure Fail2Ban

```bash
# Install Fail2Ban
sudo apt install fail2ban -y

# Create custom jail for Nginx
sudo nano /etc/fail2ban/jail.local
```

Add:

```ini
[nginx-http-auth]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log

[nginx-limit-req]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 10
```

Restart Fail2Ban:

```bash
sudo systemctl restart fail2ban
```

### 8.3 Disable Root SSH Login

```bash
sudo nano /etc/ssh/sshd_config
```

Set:

```
PermitRootLogin no
PasswordAuthentication no
```

Restart SSH:

```bash
sudo systemctl restart sshd
```

## Step 9: Performance Optimization

### 9.1 Configure PostgreSQL Connection Pooling

Already configured in `docker-compose.prod.yml` with optimized settings.

### 9.2 Enable Redis Persistence

Redis is configured with AOF (Append Only File) persistence in production.

### 9.3 Configure Log Rotation

```bash
sudo nano /etc/logrotate.d/payment-platform
```

Add:

```
/var/log/payment-platform/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 root root
    sharedscripts
}
```

## Step 10: Monitoring and Maintenance

### 10.1 Set Up Health Check Monitoring

Use a service like UptimeRobot, Pingdom, or StatusCake to monitor:
- https://yourdomain.com
- https://api.yourdomain.com/health

### 10.2 Configure Alerts

Set up alerts for:
- Service downtime
- High CPU/memory usage
- Disk space low
- Failed backups
- SSL certificate expiration

### 10.3 Regular Maintenance Tasks

**Daily:**
- Check service logs for errors
- Verify backups completed successfully

**Weekly:**
- Review monitoring dashboards
- Check disk space usage
- Review security logs

**Monthly:**
- Update Docker images
- Review and rotate logs
- Test backup restoration
- Security audit

## Troubleshooting

### Services Won't Start

```bash
# Check logs
docker-compose logs

# Check disk space
df -h

# Check memory
free -h

# Restart services
docker-compose restart
```

### Database Connection Issues

```bash
# Check PostgreSQL logs
docker-compose logs postgres

# Verify database is accessible
docker-compose exec postgres psql -U payment_user -d payment_platform -c "SELECT 1;"
```

### SSL Certificate Issues

```bash
# Verify certificate files
ls -la nginx/ssl/

# Check certificate expiration
openssl x509 -in nginx/ssl/fullchain.pem -noout -dates

# Test SSL configuration
openssl s_client -connect yourdomain.com:443
```

### High Memory Usage

```bash
# Check container resource usage
docker stats

# Restart specific service
docker-compose restart backend

# Clear Redis cache if needed
docker-compose exec redis redis-cli -a $REDIS_PASSWORD FLUSHALL
```

## Rollback Procedure

If deployment fails:

```bash
# Stop services
docker-compose down

# Restore database from backup
./scripts/restore-database.sh backups/payment_platform_backup_YYYYMMDD_HHMMSS.sql.gz

# Checkout previous version
git checkout <previous-commit>

# Rebuild and restart
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## Scaling Considerations

### Horizontal Scaling

To scale backend services:

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d --scale backend=3
```

### Database Scaling

For high traffic:
1. Set up PostgreSQL read replicas
2. Configure connection pooling (PgBouncer)
3. Implement database sharding for large datasets

### Load Balancing

For multiple servers:
1. Set up external load balancer (AWS ALB, Nginx, HAProxy)
2. Configure session affinity if needed
3. Use Redis for shared session storage

## Support and Resources

- Documentation: See README.md and DOCKER_DEPLOYMENT.md
- Logs: `docker-compose logs -f`
- Health checks: `/health` endpoints
- Monitoring: Grafana dashboard (port 3002)

## Post-Deployment Checklist

- [ ] All services running and healthy
- [ ] SSL certificates valid and auto-renewal configured
- [ ] Database migrations completed
- [ ] Admin user created and accessible
- [ ] Payment gateways tested
- [ ] Email notifications working
- [ ] Backups configured and tested
- [ ] Monitoring and alerts set up
- [ ] Security hardening completed
- [ ] Documentation updated
- [ ] Team trained on operations

## Maintenance Schedule

Create a maintenance schedule document with:
- Backup verification procedures
- Update procedures
- Security patch schedule
- Performance review schedule
- Disaster recovery drills

---

**Important**: Keep this document updated as your infrastructure evolves. Document any custom configurations or procedures specific to your deployment.
