// config/db.js
const sql = require("mssql");
const dotenv = require("dotenv");

dotenv.config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  server: process.env.DB_HOST,
  database: process.env.DB_NAME,
  options: {
    encrypt: false, // local dev
    trustServerCertificate: true
  },
};

let pool;

async function connectDB() {
  if (pool) return pool; // return existing pool if already connected
  try {
    pool = await sql.connect(config);
    console.log("SQL Server Connected Successfully");
    return pool;
  } catch (error) {
    console.error("Database Connection Error:", error);
    throw error;
  }
}

// Export a function that returns the pool after connection
async function getPool() {
  if (!pool) {
    await connectDB();
  }
  return pool;
}

module.exports = { connectDB, getPool, sql };
