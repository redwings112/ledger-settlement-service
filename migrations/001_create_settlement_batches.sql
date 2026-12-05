CREATE TABLE IF NOT EXISTS settlement_batches (
  id BIGSERIAL PRIMARY KEY,
  batch_reference VARCHAR(64) NOT NULL UNIQUE,
  merchant_code VARCHAR(32) NOT NULL,
  currency CHAR(3) NOT NULL,
  gross_amount_cents BIGINT NOT NULL CHECK (gross_amount_cents >= 0),
  fee_amount_cents BIGINT NOT NULL CHECK (fee_amount_cents >= 0),
  net_amount_cents BIGINT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO settlement_batches (
  batch_reference,
  merchant_code,
  currency,
  gross_amount_cents,
  fee_amount_cents,
  net_amount_cents,
  status
)
VALUES
  ('STL-2026-1001', 'MRC-NORTH-01', 'USD', 250000, 3750, 246250, 'SETTLED'),
  ('STL-2026-1002', 'MRC-WEST-04', 'EUR', 180000, 2700, 177300, 'PENDING'),
  ('STL-2026-1003', 'MRC-EAST-09', 'GBP', 95000, 1425, 93575, 'PENDING')
ON CONFLICT (batch_reference) DO NOTHING;
