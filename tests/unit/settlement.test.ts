import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateSettlement } from "../../src/settlement";

describe("calculateSettlement", () => {
  it("calculates fee and net amount accurately in cents", () => {
    const result = calculateSettlement({
      batchReference: "STL-2026-2001",
      merchantCode: "MRC-SOUTH-02",
      currency: "USD",
      grossAmountCents: 100000,
      feeBps: 150,
    });

    assert.equal(result.feeAmountCents, 1500);
    assert.equal(result.netAmountCents, 98500);
  });

  it("rejects non-positive gross amounts", () => {
    assert.throws(() => {
      calculateSettlement({
        batchReference: "STL-2026-2002",
        merchantCode: "MRC-SOUTH-02",
        currency: "USD",
        grossAmountCents: 0,
        feeBps: 150,
      });
    }, /grossAmountCents must be a positive integer/);
  });
});
