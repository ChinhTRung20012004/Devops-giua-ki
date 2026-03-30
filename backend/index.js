require("dotenv").config();

const cors = require("cors");
const express = require("express");
const { pool, initializeDatabase } = require("./db");

const app = express();
const appName = process.env.APP_NAME || "DevOps Backend";
const port = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/products", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, name, price FROM products ORDER BY id ASC");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

app.post("/products", async (req, res) => {
  const { name, price } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({ message: "name and price are required" });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO products (name, price) VALUES (?, ?)",
      [name, price]
    );

    return res.status(201).json({
      id: result.insertId,
      name,
      price,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create product" });
  }
});

app.get("/students", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, student_id AS studentId, class_name AS className FROM students ORDER BY id ASC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch students" });
  }
});

app.post("/students", async (req, res) => {
  const { name, studentId, className } = req.body;

  if (!name || !studentId || !className) {
    return res.status(400).json({ message: "name, studentId and className are required" });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO students (name, student_id, class_name) VALUES (?, ?, ?)",
      [name, studentId, className]
    );

    return res.status(201).json({
      id: result.insertId,
      name,
      studentId,
      className,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create student" });
  }
});

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function initializeDatabaseWithRetry(maxRetries = 15, retryDelayMs = 2000) {
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      await initializeDatabase();
      return;
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      console.log(`Database not ready (attempt ${attempt}/${maxRetries}), retrying...`);
      await delay(retryDelayMs);
    }
  }
}

async function startServer() {
  try {
    await initializeDatabaseWithRetry();
    app.listen(port, () => {
      console.log(`${appName} is running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
