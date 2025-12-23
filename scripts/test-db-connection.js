/**
 * Test Database Connection
 *
 * Run this to check if your database is set up correctly.
 * Usage: node scripts/test-db-connection.js
 */

require("dotenv").config();
const { Client } = require("pg");

async function testConnection() {
  console.log("🔍 Testing database connection...\n");
  console.log("=".repeat(50));

  // Check if DATABASE_URL is set
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error("❌ DATABASE_URL is not set in .env file!\n");
    console.log("Please create a .env file with:");
    console.log(
      "DATABASE_URL=postgresql://username:password@localhost:5432/gdsc_platform\n",
    );
    console.log(
      "Replace username, password, and database name with your values.",
    );
    process.exit(1);
  }

  console.log("✅ DATABASE_URL is configured");

  // Mask password in URL for display
  const maskedUrl = databaseUrl.replace(/:([^:@]+)@/, ":****@");
  console.log(`   URL: ${maskedUrl}\n`);

  const client = new Client({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 5000,
  });

  try {
    // Test 1: Basic connection
    console.log("1. Testing database connection...");
    await client.connect();
    console.log("   ✅ Connected successfully!\n");

    // Test 2: Check PostgreSQL version
    console.log("2. Checking PostgreSQL version...");
    const versionResult = await client.query("SELECT version()");
    const version = versionResult.rows[0].version
      .split(" ")
      .slice(0, 2)
      .join(" ");
    console.log(`   ✅ ${version}\n`);

    // Test 3: Check if tables exist
    console.log("3. Checking database tables...");
    const tablesResult = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    const tables = tablesResult.rows.map((r) => r.table_name);
    const requiredTables = [
      "users",
      "courses",
      "modules",
      "lessons",
      "course_enrollments",
    ];

    if (tables.length === 0) {
      console.log("   ⚠️  No tables found in database!");
      console.log("   💡 Run: npm run db:init to create tables\n");
    } else {
      console.log(`   Found ${tables.length} table(s): ${tables.join(", ")}`);

      const missingTables = requiredTables.filter((t) => !tables.includes(t));
      if (missingTables.length > 0) {
        console.log(`   ⚠️  Missing tables: ${missingTables.join(", ")}`);
        console.log("   💡 Run: npm run db:init to create missing tables\n");
      } else {
        console.log("   ✅ All required tables exist!\n");
      }
    }

    // Test 4: Check users table
    if (tables.includes("users")) {
      console.log("4. Checking users table...");
      const userCount = await client.query(
        "SELECT COUNT(*) as count FROM users",
      );
      const count = parseInt(userCount.rows[0].count);

      if (count > 0) {
        console.log(`   ✅ Found ${count} user(s)`);

        const adminCount = await client.query(
          "SELECT COUNT(*) as count FROM users WHERE role = 'admin'",
        );
        const admins = parseInt(adminCount.rows[0].count);
        console.log(`   📊 Admin users: ${admins}`);

        const sampleUser = await client.query(
          "SELECT email, role FROM users LIMIT 1",
        );
        if (sampleUser.rows.length > 0) {
          console.log(
            `   📧 Sample: ${sampleUser.rows[0].email} (${sampleUser.rows[0].role})\n`,
          );
        }
      } else {
        console.log("   ⚠️  No users found");
        console.log("   💡 Run: npm run db:seed to add test users\n");
      }
    }

    // Test 5: Check courses table
    if (tables.includes("courses")) {
      console.log("5. Checking courses table...");
      const courseCount = await client.query(
        "SELECT COUNT(*) as count FROM courses",
      );
      const count = parseInt(courseCount.rows[0].count);

      if (count > 0) {
        console.log(`   ✅ Found ${count} course(s)`);

        const sampleCourse = await client.query(
          "SELECT title FROM courses LIMIT 1",
        );
        if (sampleCourse.rows.length > 0) {
          console.log(`   📚 Sample: "${sampleCourse.rows[0].title}"\n`);
        }
      } else {
        console.log("   ⚠️  No courses found");
        console.log(
          "   💡 Add courses via the admin panel at /admin/courses\n",
        );
      }
    }

    // Test 6: Check modules table
    if (tables.includes("modules")) {
      console.log("6. Checking modules table...");
      const moduleCount = await client.query(
        "SELECT COUNT(*) as count FROM modules",
      );
      const count = parseInt(moduleCount.rows[0].count);
      console.log(`   📁 Found ${count} module(s)\n`);
    }

    // Test 7: Check lessons table
    if (tables.includes("lessons")) {
      console.log("7. Checking lessons table...");
      const lessonCount = await client.query(
        "SELECT COUNT(*) as count FROM lessons",
      );
      const count = parseInt(lessonCount.rows[0].count);
      console.log(`   📝 Found ${count} lesson(s)\n`);
    }

    console.log("=".repeat(50));
    console.log("✅ Database connection test complete!");
    console.log("=".repeat(50));

    // Summary
    console.log("\n📋 Summary:");
    if (tables.length === 0) {
      console.log('   - Run "npm run db:init" to create database tables');
    } else {
      const userCount = await client.query(
        "SELECT COUNT(*) as count FROM users",
      );
      if (parseInt(userCount.rows[0].count) === 0) {
        console.log('   - Run "npm run db:seed" to add test data');
      } else {
        console.log("   - Database is ready to use!");
        console.log('   - Start the app with "npm run dev"');
      }
    }
    console.log("");
  } catch (error) {
    console.error("\n❌ Database connection failed!");
    console.error("=".repeat(50));
    console.error("Error:", error.message);

    if (error.code) {
      console.error("Error code:", error.code);
    }

    console.error("\n💡 Common issues and solutions:");
    console.error("");

    if (error.code === "ECONNREFUSED") {
      console.error("   🔴 PostgreSQL is not running");
      console.error("   → Start PostgreSQL service");
      console.error(
        '   → On Windows: Open Services and start "postgresql" service',
      );
      console.error("   → On Mac: brew services start postgresql");
      console.error("   → On Linux: sudo systemctl start postgresql");
    } else if (error.code === "28P01" || error.message.includes("password")) {
      console.error("   🔴 Wrong username or password");
      console.error("   → Check DATABASE_URL in .env file");
      console.error("   → Verify PostgreSQL user credentials");
    } else if (
      error.code === "3D000" ||
      error.message.includes("does not exist")
    ) {
      console.error("   🔴 Database does not exist");
      console.error("   → Create the database first:");
      console.error("   → Run: createdb gdsc_platform");
      console.error("   → Or in psql: CREATE DATABASE gdsc_platform;");
    } else if (error.code === "ENOTFOUND") {
      console.error("   🔴 Cannot find database host");
      console.error("   → Check the host in DATABASE_URL");
      console.error('   → Use "localhost" for local development');
    } else {
      console.error("   🔴 Unknown error");
      console.error("   → Check your DATABASE_URL format:");
      console.error("   → postgresql://user:password@host:port/database");
    }

    console.error("");
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run the test
testConnection();
