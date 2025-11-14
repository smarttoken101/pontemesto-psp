# Nginx Configuration

This directory contains Nginx configuration files for the Payment Service Platform.

## Directory Structure

```
nginx/
├── nginx.conf              # Main Nginx configuration
├── conf.d/
│   └── default.conf       # Server blocks and routing configuration
├── ssl/                   # SSL/TLS certificates (not in version control)
│   ├── fullchain.pem     # Full certificate chain
│   └── privkey.pem       # Private key
└── README.md             # This file
```

## Configuration Files

### nginx.conf

Main Nginx configuration with:
- Worker process settings
- HTTP module configuration
- Gzip compression
- Security headers
- Rate limiting zones
- Upstream backend definitions

### conf.d/default.conf

Server block configurations:
- HTTP to HTTPS redirect
- API server (api.yourdomain.com)
- Frontend server (yourdomain.com)
- Rate limiting rules
- Proxy settings
- SSL/TLS configuration

## SSL/TLS Setup

### Using Let's Encrypt

1. Obtain certificates:
```bash
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

2. Copy certificates:
```bash
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem nginx/ssl/
```

3. Set permissions:
```bash
chmod 600 nginx/ssl/privkey.pem
```

### Using Custom Certificates

Place your certificate files in the `ssl/` directory:
- `fullchain.pem` - Full certificate chain
- `privkey.pem` - Private key

## Customization

### Update Domain Names

Replace placeholder domains in `conf.d/default.conf`:
- `yourdomain.com` → Your actual domain
- `api.yourdomain.com` → Your API subdomain

### Adjust Rate Limiting

Edit rate limit zones in `nginx.conf`:
```nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=auth_limit:10m rate=5r/s;
```

### Configure Timeouts

Adjust proxy timeouts in `conf.d/default.conf`:
```nginx
proxy_connect_timeout 60s;
proxy_send_timeout 60s;
proxy_read_timeout 60s;
```

## Security Features

### Enabled Security Headers

- `X-Frame-Options: SAMEORIGIN` - Prevents clickjacking
- `X-Content-Type-Options: nosniff` - Prevents MIME sniffing
- `X-XSS-Protection: 1; mode=block` - XSS protection
- `Strict-Transport-Security` - Forces HTTPS
- `Referrer-Policy` - Controls referrer information

### Rate Limiting

- API endpoints: 10 requests/second (burst 20)
- Auth endpoints: 5 requests/second (burst 5)
- Connection limit: 10 concurrent connections per IP

### SSL/TLS Configuration

- Protocols: TLSv1.2, TLSv1.3
- Strong cipher suites only
- Session caching enabled
- HSTS enabled with 1-year max-age

## Testing Configuration

### Test Nginx Configuration

```bash
docker-compose exec nginx nginx -t
```

### Reload Configuration

```bash
docker-compose exec nginx nginx -s reload
```

### View Access Logs

```bash
docker-compose logs -f nginx
```

## Troubleshooting

### 502 Bad Gateway

- Check backend services are running
- Verify upstream configuration
- Check backend health endpoints

### SSL Certificate Errors

- Verify certificate files exist in `ssl/` directory
- Check certificate expiration: `openssl x509 -in ssl/fullchain.pem -noout -dates`
- Ensure certificate matches domain name

### Rate Limiting Issues

- Adjust rate limit zones in `nginx.conf`
- Increase burst values in `conf.d/default.conf`
- Whitelist specific IPs if needed

## Performance Tuning

### Worker Processes

Adjust based on CPU cores:
```nginx
worker_processes auto;  # Uses all available cores
```

### Worker Connections

Increase for high traffic:
```nginx
worker_connections 2048;
```

### Keepalive Connections

Optimize upstream connections:
```nginx
keepalive 32;  # Maintain 32 keepalive connections to backend
```

## Monitoring

### Access Logs

Location: `/var/log/nginx/access.log`

Format includes:
- Request time
- Upstream connect time
- Upstream header time
- Upstream response time

### Error Logs

Location: `/var/log/nginx/error.log`

Log level: `warn` (can be changed to `info` or `debug`)

## Additional Resources

- [Nginx Documentation](https://nginx.org/en/docs/)
- [Nginx Security Best Practices](https://www.nginx.com/blog/nginx-security-best-practices/)
- [SSL Configuration Generator](https://ssl-config.mozilla.org/)
