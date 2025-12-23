/**
 * Database Initialization Script
 * 
 * This script creates all necessary tables in PostgreSQL.
 * Run with: npm run db:init
 * 
 * Make sure your .env file has DATABASE_URL configured.
 */

require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
  // Get database URL from environment
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('❌ Error: DATABASE_URL not found in .env file');
    console.log('Please create a .env file with DATABASE_URL=postgresql://user:password@host:port/database');
    process.exit(1);
  }

  console.log('🔄 Connecting to database...');
  
  const client = new Client({
    connectionString: databaseUrl,
  });

  try {
    await client.connect();
    console.log('✅ Connected to database');

    // Read and execute schema SQL
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    console.log('🔄 Creating tables...');
    await client.query(schemaSQL);
    console.log('✅ All tables created successfully!');

    console.log('\n📊 Database initialized successfully!');
    console.log('You can now run "npm run db:seed" to add dummy data for testing.');

  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run initialization
initDatabase();





