import { Pool } from "pg";

const DEFAULT_CONN =
  "postgres://ledger_test:ledger_test_pw@127.0.0.1:55432/settlement_test_db";

export function createPool(connectionString = process.env.DATABASE_URL || DEFAULT_CONN): Pool {
  return new Pool({
    connectionString,
    connectionTimeoutMillis: 2500,
    max: 5,
  });
}
