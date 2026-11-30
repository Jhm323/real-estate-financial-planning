import { monthlyPrincipalAndInterest } from "./mortgage";
import type { FinancialProfile, MonthlyCostBreakdown } from "./types";

const PMI_FREE_DOWN_PAYMENT_PERCENT = 20;

export function monthlyHousingCost(
  price: number,
  profile: FinancialProfile,
  hoaMonthly = 0,
): MonthlyCostBreakdown {
  const loanAmount = price * (1 - profile.downPaymentPercent / 100);
  const needsPmi = profile.downPaymentPercent < PMI_FREE_DOWN_PAYMENT_PERCENT;

  const principalAndInterest = monthlyPrincipalAndInterest(
    loanAmount,
    profile.interestRatePercent,
    profile.loanTermYears,
  );
  const propertyTax = (price * profile.propertyTaxRatePercent) / 100 / 12;
  const insurance = profile.annualInsurance / 12;
  const pmi = needsPmi ? (loanAmount * profile.pmiRatePercent) / 100 / 12 : 0;
  const hoa = hoaMonthly;

  return {
    principalAndInterest,
    propertyTax,
    insurance,
    pmi,
    hoa,
    total: principalAndInterest + propertyTax + insurance + pmi + hoa,
  };
}

export function upfrontCash(price: number, profile: FinancialProfile): number {
  const percent = profile.downPaymentPercent + profile.closingCostPercent;
  return (price * percent) / 100;
}
