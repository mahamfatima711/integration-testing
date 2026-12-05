
import app from "./app.js";
import { pool } from "./db.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Gracefully close the server and database
process.on("SIGINT", async () => {
  server.close();
  await pool.end();
  process.exit(0);
});
