
import express from "express";
import { pool } from "./db.js";

const app = express();

app.use(express.json());

// POST /users - Register a new user
app.post("/users", async (req, res) => {
  try {
    const { name, email } = req.body;

    // Validate the input
    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    // Insert user into PostgreSQL
    const result = await pool.query(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email, created_at",
      [name, email]
    );

    // Send successful response
    res.status(201).json({
      message: "User created successfully",
      user: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    console.error(error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
});

export default app;
