const MONTHS_PER_YEAR = 12;

export function monthlyPrincipalAndInterest(
  loanAmount: number,
  annualRatePercent: number,
  termYears: number,
): number {
  if (loanAmount <= 0) return 0;

  const payments = termYears * MONTHS_PER_YEAR;
  const monthlyRate = annualRatePercent / 100 / MONTHS_PER_YEAR;
  if (monthlyRate === 0) return loanAmount / payments;

  const growth = Math.pow(1 + monthlyRate, payments);
  return (loanAmount * monthlyRate * growth) / (growth - 1);
}
