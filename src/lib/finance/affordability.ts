import { monthlyHousingCost, upfrontCash } from "./monthlyCost";
import type { FinancialProfile } from "./types";

const SEARCH_CEILING = 20_000_000;
const PRICE_PRECISION = 100;

/** Highest monthly housing payment lenders' ratios allow for this household. */
export function maxMonthlyHousingPayment(profile: FinancialProfile): number {
  const monthlyIncome = profile.annualIncome / 12;
  const housingCap = (monthlyIncome * profile.maxHousingRatioPercent) / 100;
  const debtCap =
    (monthlyIncome * profile.maxDebtRatioPercent) / 100 - profile.monthlyDebts;
  return Math.max(0, Math.min(housingCap, debtCap));
}

/** Lender ratio check only: does the monthly payment fit the household's income? */
export function withinPaymentLimit(price: number, profile: FinancialProfile, hoaMonthly = 0): boolean {
  return monthlyHousingCost(price, profile, hoaMonthly).total <= maxMonthlyHousingPayment(profile);
}

/** Cash check only: is there enough for the down payment and closing costs? */
export function hasCashToClose(price: number, profile: FinancialProfile): boolean {
  return upfrontCash(price, profile) <= profile.cashAvailable;
}

/** Both checks: what a lender would actually approve. */
export function isAffordable(price: number, profile: FinancialProfile, hoaMonthly = 0): boolean {
  return withinPaymentLimit(price, profile, hoaMonthly) && hasCashToClose(price, profile);
}

/** Largest price that passes isAffordable, in whole PRICE_PRECISION steps. */
export function maxAffordablePrice(
  profile: FinancialProfile,
  hoaMonthly = 0,
): number {
  const fits = (step: number) =>
    isAffordable(step * PRICE_PRECISION, profile, hoaMonthly);

  // Monthly cost and upfront cash both rise with price, so binary search works.
  let low = 0;
  let high = SEARCH_CEILING / PRICE_PRECISION;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (fits(mid)) low = mid;
    else high = mid - 1;
  }
  return low * PRICE_PRECISION;
}
