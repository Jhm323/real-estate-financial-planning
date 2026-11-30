import type { SettingsField } from "@/components/SettingsForm/SettingsForm";
import type { BudgetSettings } from "@/lib/budget/types";
import type { FinancialProfile } from "@/lib/finance/types";

const FIELD_SPECS: { name: keyof FinancialProfile; label: string; step?: number; max?: number }[] = [
  { name: "annualIncome", label: "Gross annual household income", step: 1 },
  { name: "monthlyDebts", label: "Monthly debt payments" },
  { name: "cashAvailable", label: "Cash for down payment + closing", step: 1 },
  { name: "downPaymentPercent", label: "Down payment %", max: 100 },
  { name: "interestRatePercent", label: "Interest rate %", step: 0.001, max: 100 },
  { name: "loanTermYears", label: "Loan term (years)", step: 1, max: 50 },
  { name: "propertyTaxRatePercent", label: "Property tax rate %", step: 0.001, max: 100 },
  { name: "annualInsurance", label: "Homeowners insurance per year" },
  { name: "pmiRatePercent", label: "PMI rate %", step: 0.001, max: 100 },
  { name: "closingCostPercent", label: "Closing costs %", max: 100 },
  { name: "maxHousingRatioPercent", label: "Max housing / gross income %", max: 100 },
  { name: "maxDebtRatioPercent", label: "Max housing + debts / gross income %", max: 100 },
];

export const mortgageFields = (profile: FinancialProfile): SettingsField[] =>
  FIELD_SPECS.map((spec) => ({ ...spec, value: profile[spec.name] }));

export const budgetGoalFields = (settings: BudgetSettings): SettingsField[] => [
  { name: "emergencyFundMonths", label: "Emergency fund (months of costs)", value: settings.emergencyFundMonths, step: 0.5, max: 36 },
  { name: "savingsTargetPercent", label: "Keep saving this % of income", value: settings.savingsTargetPercent, step: 1, max: 100 },
];
