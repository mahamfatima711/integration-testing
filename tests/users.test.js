
import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../src/app.js";
import { pool } from "../src/db.js";

const testEmail = `test-${Date.now()}@example.com`;

test("POST /users creates and stores a user in PostgreSQL", async () => {
  try {
    // Send a real HTTP request to our API
    const response = await request(app)
      .post("/users")
      .send({
        name: "Test User",
        email: testEmail,
      });

    // Verify the API response
    assert.equal(response.status, 201);
    assert.equal(response.body.message, "User created successfully");
    assert.equal(response.body.user.name, "Test User");
    assert.equal(response.body.user.email, testEmail);
    assert.ok(response.body.user.id);

    // Verify that the user really exists in PostgreSQL
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [testEmail]
    );

    assert.equal(result.rows.length, 1);
    assert.equal(result.rows[0].name, "Test User");
    assert.equal(result.rows[0].email, testEmail);

    console.log("Integration test passed: user is stored in PostgreSQL");
  } finally {
    // Clean up test data after execution
    await pool.query(
      "DELETE FROM users WHERE email = $1",
      [testEmail]
    );
  }
});

// Close the database connection after all tests finish
after(async () => {
  await pool.end();
});
