export interface SettlementInput {
  batchReference: string;
  merchantCode: string;
  currency: string;
  grossAmountCents: number;
  feeBps: number;
}

export interface SettlementCalculation {
  batchReference: string;
  merchantCode: string;
  currency: string;
  grossAmountCents: number;
  feeAmountCents: number;
  netAmountCents: number;
}

export function calculateSettlement(input: SettlementInput): SettlementCalculation {
  if (!input.batchReference.trim()) {
    throw new Error("batchReference is required");
  }
  if (!/^[A-Z]{3}$/.test(input.currency)) {
    throw new Error("currency must be a 3-letter ISO code");
  }
  if (!Number.isInteger(input.grossAmountCents) || input.grossAmountCents <= 0) {
    throw new Error("grossAmountCents must be a positive integer");
  }
  if (!Number.isInteger(input.feeBps) || input.feeBps < 0 || input.feeBps > 5000) {
    throw new Error("feeBps must be between 0 and 5000");
  }

  const feeAmountCents = Math.round((input.grossAmountCents * input.feeBps) / 10000);
  const netAmountCents = input.grossAmountCents - feeAmountCents;

  return {
    batchReference: input.batchReference.trim(),
    merchantCode: input.merchantCode.trim(),
    currency: input.currency,
    grossAmountCents: input.grossAmountCents,
    feeAmountCents,
    netAmountCents,
  };
}
