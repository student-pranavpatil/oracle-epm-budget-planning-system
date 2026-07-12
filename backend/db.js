const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || "localhost",
  user:     process.env.DB_USER     || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME     || "epm_budget_db",
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;

pool.getConnection()
  .then(conn => {
    console.log("✅ MySQL Connected Successfully");
    conn.release();
  })
  .catch(err => {
    console.error("❌ MySQL Connection Error");
    console.error(err);
  });