/**
 * Database Connection Utility
 *
 * This module provides a connection pool for PostgreSQL.
 * Uses connection pooling for better performance.
 * Includes error handling and connection testing.
 */

import pg from "pg";

const { Pool } = pg;

// Database configuration
const dbConfig = {
  connectionString: process.env.DATABASE_URL,
  // Connection pool settings
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 5000, // Return an error after 5 seconds if connection could not be established
};

// Only create pool if DATABASE_URL is configured
let pool = null;
let isConnected = false;
let connectionError = null;

// Initialize pool if DATABASE_URL exists
if (process.env.DATABASE_URL) {
  pool = new Pool(dbConfig);

  // Handle pool errors
  pool.on("error", (err, client) => {
    console.error("Unexpected error on idle client:", err.message);
    isConnected = false;
    connectionError = err;
  });

  pool.on("connect", () => {
    isConnected = true;
    connectionError = null;
  });
} else {
  console.warn(
    "DATABASE_URL is not configured. Database features will be unavailable.",
  );
  connectionError = new Error("DATABASE_URL is not configured");
}

/**
 * Test database connection
 * @returns {Promise<boolean>} True if connected, false otherwise
 */
async function testConnection() {
  if (!pool) {
    console.warn("Database pool not initialized - DATABASE_URL may be missing");
    return false;
  }

  try {
    const client = await pool.connect();
    await client.query("SELECT 1");
    client.release();
    isConnected = true;
    connectionError = null;
    return true;
  } catch (error) {
    console.error("Database connection test failed:", error.message);
    isConnected = false;
    connectionError = error;
    return false;
  }
}

/**
 * Check if database is available
 * @returns {boolean} True if database is available
 */
function isDatabaseAvailable() {
  return pool !== null && isConnected;
}

/**
 * Get the last connection error
 * @returns {Error|null} The last connection error or null
 */
function getConnectionError() {
  return connectionError;
}

/**
 * Execute a database query
 * @param {string} text - SQL query text
 * @param {Array} params - Query parameters
 * @returns {Promise} Query result
 * @throws {Error} If database is not available or query fails
 */
async function query(text, params) {
  if (!pool) {
    const error = new Error(
      "Database not configured. Please set DATABASE_URL environment variable.",
    );
    error.code = "NO_DATABASE";
    throw error;
  }

  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;

    // Mark as connected on successful query
    isConnected = true;
    connectionError = null;

    // Log slow queries (optional, for debugging)
    if (duration > 1000) {
      console.log("Slow query:", {
        text: text.substring(0, 100),
        duration,
        rows: res.rowCount,
      });
    }
    return res;
  } catch (error) {
    const duration = Date.now() - start;
    console.error("Database query error:", {
      message: error.message,
      code: error.code,
      duration,
      query: text.substring(0, 100),
    });

    // Check for connection-related errors
    if (
      error.code === "ECONNREFUSED" ||
      error.code === "ENOTFOUND" ||
      error.code === "57P03" || // cannot_connect_now
      error.code === "08000" || // connection_exception
      error.code === "08003" || // connection_does_not_exist
      error.code === "08006"
    ) {
      // connection_failure
      isConnected = false;
      connectionError = error;
    }

    throw error;
  }
}

/**
 * Get a client from the pool for transactions
 * @returns {Promise<Client>} Database client
 * @throws {Error} If database is not available
 */
async function getClient() {
  if (!pool) {
    const error = new Error(
      "Database not configured. Please set DATABASE_URL environment variable.",
    );
    error.code = "NO_DATABASE";
    throw error;
  }

  try {
    const client = await pool.connect();
    isConnected = true;
    connectionError = null;
    return client;
  } catch (error) {
    console.error("Failed to get database client:", error.message);
    isConnected = false;
    connectionError = error;
    throw error;
  }
}

/**
 * Execute a transaction with automatic commit/rollback
 * @param {Function} callback - Async function that receives the client and executes queries
 * @returns {Promise<any>} Result of the callback
 */
async function transaction(callback) {
  const client = await getClient();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Gracefully close the pool
 * @returns {Promise<void>}
 */
async function closePool() {
  if (pool) {
    await pool.end();
    isConnected = false;
    console.log("Database pool closed");
  }
}

export {
  query,
  getClient,
  pool,
  testConnection,
  isDatabaseAvailable,
  getConnectionError,
  transaction,
  closePool,
};
