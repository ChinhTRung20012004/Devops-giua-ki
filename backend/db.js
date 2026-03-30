const mysql = require("mysql2/promise");

const basePoolOptions = {
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

const pool = process.env.DB_URL
  ? mysql.createPool({
      ...basePoolOptions,
      uri: process.env.DB_URL,
    })
  : mysql.createPool({
      ...basePoolOptions,
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

async function initializeDatabase() {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      price DECIMAL(10, 2) NOT NULL
    )
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      student_id VARCHAR(100) NOT NULL,
      class_name VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

module.exports = {
  pool,
  initializeDatabase,
};
