export default () => ({
  port: process.env.PORT ? Number(process.env.PORT) : 4000,
  databaseUrl: process.env.DATABASE_URL ?? '',
  redisUrl: process.env.REDIS_URL ?? '',
  jwt: {
    accessTokenSecret: process.env.JWT_ACCESS_SECRET ?? 'change-me',
    refreshTokenSecret: process.env.JWT_REFRESH_SECRET ?? 'change-me-too',
    accessTokenTtl: process.env.JWT_ACCESS_TTL ?? '15m',
    refreshTokenTtl: process.env.JWT_REFRESH_TTL ?? '7d',
  },
  storage: {
    s3Bucket: process.env.S3_BUCKET ?? '',
    region: process.env.S3_REGION ?? 'us-east-1',
  },
  email: {
    provider: process.env.EMAIL_PROVIDER ?? 'sendgrid',
    from: process.env.EMAIL_FROM ?? 'noreply@paymentplatform.com',
    sendgridApiKey: process.env.SENDGRID_API_KEY ?? '',
  },
});

