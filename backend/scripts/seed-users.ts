/**
 * Seed Script - Create Test Users
 * 
 * This script creates test users for development and testing.
 * Run with: npm run seed:users
 * 
 * Test Credentials:
 * - Admin: admin@pontemesto.com / admin123
 * - Merchant: merchant@pontemesto.com / merchant123
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting user seed...\n');

  // Hash passwords
  const adminPasswordHash = await bcrypt.hash('admin123', 12);
  const merchantPasswordHash = await bcrypt.hash('merchant123', 12);

  // Create Admin User
  const adminEmail = 'admin@pontemesto.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log('⚠️  Admin user already exists, skipping...');
  } else {
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: adminPasswordHash,
        role: 'ADMIN',
      },
    });
    console.log('✅ Admin user created:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: admin123`);
    console.log(`   Role: ADMIN\n`);
  }

  // Create Merchant User
  const merchantEmail = 'merchant@pontemesto.com';
  const existingMerchant = await prisma.user.findUnique({
    where: { email: merchantEmail },
    include: { merchantProfile: true },
  });

  if (existingMerchant) {
    console.log('⚠️  Merchant user already exists, skipping...');
    
    // Update merchant profile to ACTIVE if it exists but is not active
    if (existingMerchant.merchantProfile && existingMerchant.merchantProfile.status !== 'ACTIVE') {
      await prisma.merchantProfile.update({
        where: { id: existingMerchant.merchantProfile.id },
        data: { status: 'ACTIVE' },
      });
      console.log('✅ Merchant profile updated to ACTIVE status\n');
    }
  } else {
    const merchant = await prisma.user.create({
      data: {
        email: merchantEmail,
        passwordHash: merchantPasswordHash,
        role: 'MERCHANT',
        merchantProfile: {
          create: {
            businessName: 'Test Merchant Inc.',
            businessType: 'E-commerce',
            contactPhone: '+1-555-0123',
            address: '123 Business Street, City, State 12345',
            bankAccountNumber: '1234567890',
            bankName: 'Test Bank',
            balance: 10000.00, // Starting balance for testing
            status: 'ACTIVE', // Set to ACTIVE for immediate testing
          },
        },
      },
      include: {
        merchantProfile: true,
      },
    });
    console.log('✅ Merchant user created:');
    console.log(`   Email: ${merchantEmail}`);
    console.log(`   Password: merchant123`);
    console.log(`   Role: MERCHANT`);
    console.log(`   Business: ${merchant.merchantProfile?.businessName}`);
    console.log(`   Status: ${merchant.merchantProfile?.status}`);
    console.log(`   Balance: $${merchant.merchantProfile?.balance}\n`);
  }

  // Create additional test merchant (pending status)
  const pendingMerchantEmail = 'pending@pontemesto.com';
  const existingPending = await prisma.user.findUnique({
    where: { email: pendingMerchantEmail },
  });

  if (existingPending) {
    console.log('⚠️  Pending merchant user already exists, skipping...');
  } else {
    const pendingMerchant = await prisma.user.create({
      data: {
        email: pendingMerchantEmail,
        passwordHash: merchantPasswordHash,
        role: 'MERCHANT',
        merchantProfile: {
          create: {
            businessName: 'Pending Business LLC',
            businessType: 'Retail',
            contactPhone: '+1-555-0456',
            address: '456 Pending Ave, City, State 54321',
            bankAccountNumber: '0987654321',
            bankName: 'Another Bank',
            balance: 0.00,
            status: 'PENDING', // Pending approval
          },
        },
      },
      include: {
        merchantProfile: true,
      },
    });
    console.log('✅ Pending merchant user created:');
    console.log(`   Email: ${pendingMerchantEmail}`);
    console.log(`   Password: merchant123`);
    console.log(`   Status: PENDING (needs admin approval)\n`);
  }

  console.log('✨ Seed completed!\n');
  console.log('📋 Test Credentials Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('ADMIN USER:');
  console.log('  Email:    admin@pontemesto.com');
  console.log('  Password: admin123');
  console.log('  Access:   Admin Console (/admin)');
  console.log('');
  console.log('MERCHANT USER (Active):');
  console.log('  Email:    merchant@pontemesto.com');
  console.log('  Password: merchant123');
  console.log('  Access:   Merchant Portal (/merchant)');
  console.log('  Status:   ACTIVE (ready to use)');
  console.log('');
  console.log('MERCHANT USER (Pending):');
  console.log('  Email:    pending@pontemesto.com');
  console.log('  Password: merchant123');
  console.log('  Access:   Merchant Portal (/merchant)');
  console.log('  Status:   PENDING (needs approval)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding users:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

