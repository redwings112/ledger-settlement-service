import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import http from "http";
import { createPool } from "../../src/db";
import { createServer } from "../../src/server";

describe("Settlement batch endpoints", () => {
  const pool = createPool();
  const server = createServer(pool);
  let baseUrl = "";

  before(async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        if (addr && typeof addr === "object") {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await pool.end();
  });

  it("returns seeded settlement batches from GET /v1/batches", async () => {
    const res = await fetch(`${baseUrl}/v1/batches`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as { batches: Array<{ batch_reference: string }> };
    assert.ok(Array.isArray(data.batches));
    assert.ok(data.batches.some((b) => b.batch_reference === "STL-2026-1001"));
  });

  it("creates and returns a new settlement batch via POST /v1/batches", async () => {
    const ref = `STL-2026-INT-${Date.now()}`;
    const res = await fetch(`${baseUrl}/v1/batches`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        batchReference: ref,
        merchantCode: "MRC-CENTRAL-07",
        currency: "USD",
        grossAmountCents: 50000,
        feeBps: 200,
      }),
    });

    assert.equal(res.status, 201);
    const created = (await res.json()) as {
      batch: { batch_reference: string; fee_amount_cents: number; net_amount_cents: number };
    };
    assert.equal(created.batch.batch_reference, ref);
    assert.equal(created.batch.fee_amount_cents, 1000);
    assert.equal(created.batch.net_amount_cents, 49000);

    await pool.query("DELETE FROM settlement_batches WHERE batch_reference = $1", [ref]);
  });
});
