import http from "http";
import { Pool } from "pg";
import { createPool } from "./db";
import { calculateSettlement } from "./settlement";

export function createServer(pool: Pool = createPool()): http.Server {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

    if (req.method === "GET" && url.pathname === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", service: "ledger-settlement-service" }));
      return;
    }

    if (req.method === "GET" && url.pathname === "/v1/batches") {
      try {
        const result = await pool.query(
          "SELECT id, batch_reference, merchant_code, currency, gross_amount_cents, fee_amount_cents, net_amount_cents, status FROM settlement_batches ORDER BY id ASC"
        );
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ batches: result.rows }));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Database query failed";
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: message }));
      }
      return;
    }

    if (req.method === "POST" && url.pathname === "/v1/batches") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk.toString("utf8");
      });
      req.on("end", async () => {
        try {
          const parsed = JSON.parse(body || "{}");
          const calc = calculateSettlement({
            batchReference: String(parsed.batchReference || ""),
            merchantCode: String(parsed.merchantCode || ""),
            currency: String(parsed.currency || ""),
            grossAmountCents: Number(parsed.grossAmountCents),
            feeBps: Number(parsed.feeBps ?? 150),
          });

          const inserted = await pool.query(
            `INSERT INTO settlement_batches
              (batch_reference, merchant_code, currency, gross_amount_cents, fee_amount_cents, net_amount_cents, status)
             VALUES ($1, $2, $3, $4, $5, $6, 'PENDING')
             RETURNING id, batch_reference, merchant_code, currency, gross_amount_cents, fee_amount_cents, net_amount_cents, status`,
            [
              calc.batchReference,
              calc.merchantCode,
              calc.currency,
              calc.grossAmountCents,
              calc.feeAmountCents,
              calc.netAmountCents,
            ]
          );

          res.writeHead(201, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ batch: inserted.rows[0] }));
        } catch (err) {
          const message = err instanceof Error ? err.message : "Invalid request";
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: message }));
        }
      });
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  const server = createServer();
  server.listen(port, () => {
    console.log(`ledger-settlement-service listening on port ${port}`);
  });
}
