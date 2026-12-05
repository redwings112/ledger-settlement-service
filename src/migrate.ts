import fs from "fs";
import path from "path";
import { createPool } from "./db";

export async function runMigrations(): Promise<void> {
  const pool = createPool();
  const migrationPath = path.resolve(__dirname, "../migrations/001_create_settlement_batches.sql");
  const sql = fs.readFileSync(migrationPath, "utf8");

  try {
    await pool.query(sql);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log("Migrations applied.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Migration failed:", err);
      process.exit(1);
    });
}
