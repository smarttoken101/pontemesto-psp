# Deployment Checklist

Use this checklist to ensure all deployment steps are completed correctly.

## Pre-Deployment

### Infrastructure
- [ ] Server provisioned with minimum requirements (4 CPU, 8GB RAM, 50GB SSD)
- [ ] Docker and Docker Compose installed
- [ ] Domain name registered and DNS configured
- [ ] SSL/TLS certificates obtained
- [ ] Firewall configured (ports 80, 443, 22)
- [ ] Backup storage configured (S3 or local)

### Accounts and Services
- [ ] Stripe account created (production keys obtained)
- [ ] Alipay account created (production credentials obtained)
- [ ] UnionPay account created (production credentials obtained)
- [ ] SendGrid account created (API key obtained)
- [ ] Infura/Alchemy account for Ethereum RPC
- [ ] Bitcoin node access configured (if applicable)

### Configuration Files
- [ ] `.env` file created from `.env.production` template
- [ ] All passwords changed from defaults
- [ ] JWT secrets generated (64+ characters)
- [ ] Payment gateway credentials configured
- [ ] Email service credentials configured
- [ ] Domain names updated in configuration
- [ ] CORS origins configured correctly
- [ ] Nginx configuration updated with actual domains
- [ ] SSL certificate paths configured

## Deployment

### Initial Setup
- [ ] Repository cloned to server
- [ ] Environment variables configured
- [ ] SSL certificates copied to `nginx/ssl/`
- [ ] File permissions set correctly
- [ ] Docker images built successfully

### Service Startup
- [ ] PostgreSQL container started and healthy
- [ ] Redis container started and healthy
- [ ] Backend container started and healthy
- [ ] Frontend container started and healthy
- [ ] Nginx container started and healthy (if using)

### Database Setup
- [ ] Database migrations executed successfully
- [ ] Initial data seeded (admin user, etc.)
- [ ] Database connection verified
- [ ] Prisma Client generated

### Verification
- [ ] Backend health endpoint responding (https://api.yourdomain.com/health)
- [ ] Frontend loading correctly (https://yourdomain.com)
- [ ] SSL certificate valid and trusted
- [ ] Admin login working
- [ ] Merchant registration working
- [ ] Email notifications sending correctly

## Post-Deployment

### Security
- [ ] All default passwords changed
- [ ] SSH root login disabled
- [ ] SSH password authentication disabled
- [ ] Firewall rules verified
- [ ] Fail2Ban configured
- [ ] Security headers verified (X-Frame-Options, etc.)
- [ ] Rate limiting tested
- [ ] CORS configuration verified

### Monitoring
- [ ] Monitoring stack deployed (optional)
- [ ] Grafana dashboards configured
- [ ] Prometheus scraping metrics
- [ ] Log aggregation working (Loki)
- [ ] Health check monitoring configured (UptimeRobot, etc.)
- [ ] Alert notifications configured

### Backups
- [ ] Backup script tested successfully
- [ ] Automated backup cron job configured
- [ ] Backup restoration tested
- [ ] S3 backup upload working (if configured)
- [ ] Backup retention policy configured

### SSL/TLS
- [ ] SSL certificate auto-renewal configured
- [ ] Post-renewal hook script created
- [ ] Certificate renewal tested (dry-run)
- [ ] Certificate expiration monitoring configured

### Performance
- [ ] PostgreSQL connection pooling configured
- [ ] Redis caching working
- [ ] Nginx compression enabled
- [ ] Static asset caching configured
- [ ] Load testing performed (optional)

### Documentation
- [ ] Deployment details documented
- [ ] Admin credentials stored securely
- [ ] API keys and secrets stored in password manager
- [ ] Runbook created for common operations
- [ ] Team trained on deployment procedures

## Testing

### Functional Testing
- [ ] User registration flow tested
- [ ] Login/logout tested
- [ ] Admin approval workflow tested
- [ ] Payment reception tested (test mode)
- [ ] Payment sending tested (test mode)
- [ ] Transaction history verified
- [ ] Balance adjustments tested
- [ ] Email notifications received

### Payment Gateway Testing
- [ ] Stripe integration tested
- [ ] Alipay integration tested (if applicable)
- [ ] UnionPay integration tested (if applicable)
- [ ] Cryptocurrency payments tested (testnet)
- [ ] Webhook handlers verified

### Security Testing
- [ ] SQL injection testing performed
- [ ] XSS protection verified
- [ ] CSRF protection verified
- [ ] Rate limiting tested
- [ ] Authentication bypass attempts tested
- [ ] Authorization checks verified

### Performance Testing
- [ ] Response times acceptable (<500ms for API)
- [ ] Database queries optimized
- [ ] Memory usage within limits
- [ ] CPU usage within limits
- [ ] Concurrent user testing performed

## Production Readiness

### Final Checks
- [ ] All test data removed
- [ ] Production payment gateway keys configured
- [ ] Cryptocurrency mainnet configured
- [ ] Email templates reviewed
- [ ] Terms of service and privacy policy linked
- [ ] Support contact information configured
- [ ] Error pages customized

### Compliance
- [ ] PCI DSS requirements reviewed
- [ ] GDPR compliance verified (if applicable)
- [ ] Data retention policies configured
- [ ] Privacy policy published
- [ ] Terms of service published

### Operations
- [ ] On-call rotation established
- [ ] Incident response plan documented
- [ ] Escalation procedures defined
- [ ] Maintenance windows scheduled
- [ ] Change management process defined

## Go-Live

### Launch Day
- [ ] Final backup taken
- [ ] All services verified healthy
- [ ] Monitoring dashboards open
- [ ] Team on standby
- [ ] Communication plan ready
- [ ] Rollback plan prepared

### Post-Launch (First 24 Hours)
- [ ] Monitor error logs continuously
- [ ] Check payment processing
- [ ] Verify email delivery
- [ ] Monitor system resources
- [ ] Check backup completion
- [ ] Review security logs

### Post-Launch (First Week)
- [ ] Daily health checks performed
- [ ] Performance metrics reviewed
- [ ] User feedback collected
- [ ] Bug reports triaged
- [ ] Security audit performed
- [ ] Backup restoration tested

## Maintenance Schedule

### Daily
- [ ] Check service health
- [ ] Review error logs
- [ ] Verify backup completion
- [ ] Monitor system resources

### Weekly
- [ ] Review monitoring dashboards
- [ ] Check disk space usage
- [ ] Review security logs
- [ ] Update dependencies (if needed)

### Monthly
- [ ] Update Docker images
- [ ] Rotate logs
- [ ] Test backup restoration
- [ ] Security audit
- [ ] Performance review
- [ ] Certificate expiration check

### Quarterly
- [ ] Disaster recovery drill
- [ ] Penetration testing
- [ ] Compliance audit
- [ ] Capacity planning review
- [ ] Documentation update

## Emergency Contacts

Document emergency contacts:

- [ ] System Administrator: _______________
- [ ] Database Administrator: _______________
- [ ] Security Team: _______________
- [ ] Payment Gateway Support: _______________
- [ ] Hosting Provider Support: _______________
- [ ] On-Call Engineer: _______________

## Sign-Off

- [ ] Technical Lead: _________________ Date: _______
- [ ] Security Officer: _________________ Date: _______
- [ ] Operations Manager: _________________ Date: _______
- [ ] Product Owner: _________________ Date: _______

---

**Notes:**
- Keep this checklist updated as procedures change
- Document any deviations from the checklist
- Review and improve the checklist after each deployment
