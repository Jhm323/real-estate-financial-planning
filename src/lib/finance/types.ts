export interface FinancialProfile {
  /** Combined gross annual household income. */
  annualIncome: number;
  /** Recurring monthly debt payments (car, student loans, cards). */
  monthlyDebts: number;
  /** Cash available for down payment and closing costs. */
  cashAvailable: number;
  downPaymentPercent: number;
  interestRatePercent: number;
  loanTermYears: number;
  propertyTaxRatePercent: number;
  annualInsurance: number;
  /** Annual PMI as a percent of the loan, charged when down payment is under 20%. */
  pmiRatePercent: number;
  closingCostPercent: number;
  /** Max share of gross income for housing (lender "front-end" ratio). */
  maxHousingRatioPercent: number;
  /** Max share of gross income for housing plus debts ("back-end" ratio). */
  maxDebtRatioPercent: number;
}

export interface MonthlyCostBreakdown {
  principalAndInterest: number;
  propertyTax: number;
  insurance: number;
  pmi: number;
  hoa: number;
  total: number;
}
