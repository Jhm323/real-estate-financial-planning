import { DEFAULT_FINANCIAL_PROFILE } from "./schema";
import type { FinancialProfile } from "./types";

export function makeProfile(overrides: Partial<FinancialProfile> = {}): FinancialProfile {
  return {
    ...DEFAULT_FINANCIAL_PROFILE,
    annualIncome: 150_000,
    cashAvailable: 150_000,
    ...overrides,
  };
}
