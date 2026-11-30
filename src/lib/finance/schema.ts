import { z } from "zod";
import type { FinancialProfile } from "./types";

const money = z.coerce.number().finite().min(0);
const percent = z.coerce.number().finite().min(0).max(100);

export const financialProfileSchema = z.object({
  annualIncome: money,
  monthlyDebts: money,
  cashAvailable: money,
  downPaymentPercent: percent,
  interestRatePercent: percent,
  loanTermYears: z.coerce.number().int().min(1).max(50),
  propertyTaxRatePercent: percent,
  annualInsurance: money,
  pmiRatePercent: percent,
  closingCostPercent: percent,
  maxHousingRatioPercent: percent,
  maxDebtRatioPercent: percent,
}) satisfies z.ZodType<FinancialProfile>;

/** Typical lender assumptions, used until the household enters its own. */
export const DEFAULT_FINANCIAL_PROFILE = financialProfileSchema.parse({
  annualIncome: 0,
  monthlyDebts: 0,
  cashAvailable: 0,
  downPaymentPercent: 20,
  interestRatePercent: 6.5,
  loanTermYears: 30,
  propertyTaxRatePercent: 1.1,
  annualInsurance: 1800,
  pmiRatePercent: 0.5,
  closingCostPercent: 3,
  maxHousingRatioPercent: 28,
  maxDebtRatioPercent: 36,
});
