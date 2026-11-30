import type { BudgetSummary } from "@/lib/budget/summary";
import { maxMonthlyHousingPayment, withinPaymentLimit } from "./affordability";
import { monthlyHousingCost, upfrontCash } from "./monthlyCost";
import type { FinancialProfile, MonthlyCostBreakdown } from "./types";

export interface HomeOutlook {
  price: number;
  payment: MonthlyCostBreakdown;
  cashToClose: number;
  cashLeftAfterClosing: number;
  /** Monthly left over if this payment replaced current housing. */
  monthlyLeftOver: number;
  /** Change in monthly left over versus today. Negative means less room. */
  monthlyChange: number;
  /** Share of actual net income left over, 0–100. */
  savingsRatePercent: number;
  /** False until cash for down payment + closing is entered. */
  hasCashEntered: boolean;
  lenderMaxPayment: number;
  /** Payment vs lender income ratios only; cash is reported separately. */
  withinLenderLimits: boolean;
  budgetCeiling: number;
  withinBudgetCeiling: boolean;
}

/** What buying at `price` would do to this household's month and savings. */
export function homeOutlook(
  price: number,
  hoaMonthly: number,
  profile: FinancialProfile,
  budget: BudgetSummary,
): HomeOutlook {
  const payment = monthlyHousingCost(price, profile, hoaMonthly);
  const cashToClose = upfrontCash(price, profile);
  const monthlyLeftOver = budget.actualBalance + budget.currentHousing - payment.total;

  return {
    price,
    payment,
    cashToClose,
    cashLeftAfterClosing: profile.cashAvailable - cashToClose,
    hasCashEntered: profile.cashAvailable > 0,
    monthlyLeftOver,
    monthlyChange: monthlyLeftOver - budget.actualBalance,
    savingsRatePercent: budget.actualIncome > 0 ? (monthlyLeftOver / budget.actualIncome) * 100 : 0,
    lenderMaxPayment: maxMonthlyHousingPayment(profile),
    withinLenderLimits: withinPaymentLimit(price, profile, hoaMonthly),
    budgetCeiling: budget.housingCeiling,
    withinBudgetCeiling: payment.total <= budget.housingCeiling,
  };
}
