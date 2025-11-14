/**
 * Database Setup Script
 * 
 * This script helps verify database connectivity and run migrations.
 * Run with: npx tsx scripts/setup-db.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking database connection...');
  
  try {
    await prisma.$connect();
    console.log('✅ Database connection successful!');
    
    // Test query
    const userCount = await prisma.user.count();
    console.log(`📊 Current user count: ${userCount}`);
    
    const merchantCount = await prisma.merchantProfile.count();
    console.log(`📊 Current merchant count: ${merchantCount}`);
    
    console.log('\n✨ Database is ready to use!');
    console.log('\nNext steps:');
    console.log('1. Start the development server: npm run dev');
    console.log('2. Open Prisma Studio: npm run prisma:studio');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    console.log('\n📝 Please ensure:');
    console.log('1. PostgreSQL is running');
    console.log('2. Database "payment_platform" exists');
    console.log('3. DATABASE_URL in .env is correct');
    console.log('4. Run migrations: npm run prisma:migrate');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
