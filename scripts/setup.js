/**
 * Setup Helper Script
 * 
 * This script helps you set up the environment variables interactively.
 * Run with: node scripts/setup.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const crypto = require('crypto');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setup() {
  console.log('🚀 GDSC Platform Setup\n');
  console.log('This script will help you configure your .env file.\n');

  const env = {};

  // Database configuration
  console.log('📊 Database Configuration:');
  env.DATABASE_URL = await question('PostgreSQL connection string (postgresql://user:password@host:port/database): ');
  
  // JWT Secret
  console.log('\n🔐 Security:');
  const generateJWT = await question('Generate a random JWT secret? (y/n): ');
  if (generateJWT.toLowerCase() === 'y') {
    env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
    console.log(`✅ Generated JWT secret: ${env.JWT_SECRET.substring(0, 20)}...`);
  } else {
    env.JWT_SECRET = await question('Enter JWT secret (or press Enter to generate): ');
    if (!env.JWT_SECRET) {
      env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
      console.log(`✅ Generated JWT secret: ${env.JWT_SECRET.substring(0, 20)}...`);
    }
  }

  // Server configuration
  console.log('\n🌐 Server Configuration:');
  env.PORT = await question('Port (default: 3000): ') || '3000';
  env.NODE_ENV = await question('Environment (development/production, default: development): ') || 'development';

  // Email configuration
  console.log('\n📧 Email Configuration (for notifications):');
  console.log('Note: For Gmail, you need to use an App Password (not your regular password).');
  console.log('Enable 2FA on Gmail, then generate App Password at: https://myaccount.google.com/apppasswords\n');
  
  const useEmail = await question('Configure email? (y/n): ');
  if (useEmail.toLowerCase() === 'y') {
    env.EMAIL_HOST = await question('SMTP host (default: smtp.gmail.com): ') || 'smtp.gmail.com';
    env.EMAIL_PORT = await question('SMTP port (default: 587): ') || '587';
    env.EMAIL_USER = await question('Email address: ');
    env.EMAIL_PASS = await question('Email password/App Password: ');
    env.EMAIL_FROM = await question('From email (default: noreply@gdsc-platform.com): ') || 'noreply@gdsc-platform.com';
  } else {
    env.EMAIL_HOST = 'smtp.gmail.com';
    env.EMAIL_PORT = '587';
    env.EMAIL_USER = '';
    env.EMAIL_PASS = '';
    env.EMAIL_FROM = 'noreply@gdsc-platform.com';
  }

  // File upload configuration
  console.log('\n📁 File Upload Configuration:');
  env.UPLOAD_DIR = await question('Upload directory (default: ./uploads): ') || './uploads';
  env.UPLOAD_URL = await question('Upload URL (default: http://localhost:3000/uploads): ') || 'http://localhost:3000/uploads';

  // Frontend URL
  env.FRONTEND_URL = await question('Frontend URL (default: http://localhost:3000): ') || 'http://localhost:3000';

  // Write .env file
  const envPath = path.join(process.cwd(), '.env');
  const envContent = Object.entries(env)
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  fs.writeFileSync(envPath, envContent);
  console.log('\n✅ .env file created successfully!');
  console.log(`\n📝 Next steps:`);
  console.log('1. Review the .env file and update any values if needed');
  console.log('2. Make sure PostgreSQL is running and create the database');
  console.log('3. Run: npm run db:init');
  console.log('4. (Optional) Run: npm run db:seed');
  console.log('5. Run: npm run dev');
  console.log('\n🎉 Setup complete!');

  rl.close();
}

setup().catch(console.error);





