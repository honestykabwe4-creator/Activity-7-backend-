const { Pool } = require("pg");
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. Create .env using .env.example.");
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  connectionTimeoutMillis: 10000
});
pool.on("error", error => console.error("Unexpected PostgreSQL pool error:", error));
module.exports = pool;
