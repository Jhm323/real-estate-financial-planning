export interface FinanceSectionInfo {
  id: string;
  title: string;
  note?: string;
}

/** One list drives both the section headings and the in-page nav, so they can't drift. */
export const FINANCE_SECTIONS = {
  outlook: { id: "outlook", title: "Financial outlook", note: "What buying this home would do to your monthly budget." },
  overview: { id: "overview", title: "Overview" },
  buckets: { id: "buckets", title: "50 / 30 / 20", note: "Share of actual net income. Money not spent counts as savings." },
  income: { id: "income", title: "Monthly income", note: "Net, after taxes and payroll deductions." },
  bills: { id: "bills", title: "Bills", note: "Fixed costs. Tick Housing on rent or mortgage." },
  spending: { id: "spending", title: "Spending", note: "Variable costs like groceries, fuel and dining." },
  deductions: {
    id: "deductions",
    title: "Payroll deductions",
    note: "Already taken out of net pay, so not counted in monthly cost. Tracked for reference.",
  },
  goals: { id: "goals", title: "Budget goals" },
  mortgage: {
    id: "mortgage",
    title: "Mortgage assumptions",
    note: "Used to check listings against lender limits. Lenders use gross (pre-tax) income.",
  },
} satisfies Record<string, FinanceSectionInfo>;

export type FinanceSectionKey = keyof typeof FINANCE_SECTIONS;

const NAV_SHORT_TITLES: Partial<Record<FinanceSectionKey, string>> = {
  outlook: "Outlook",
  income: "Income",
  deductions: "Deductions",
  goals: "Goals",
  mortgage: "Mortgage",
};

/** Sections the user can reorder. The outlook is contextual and always pinned first. */
export type SortableSectionKey = Exclude<FinanceSectionKey, "outlook">;

export const DEFAULT_SECTION_ORDER: SortableSectionKey[] = [
  "overview",
  "buckets",
  "income",
  "bills",
  "spending",
  "deductions",
  "goals",
  "mortgage",
];

const isSortableKey = (value: unknown): value is SortableSectionKey =>
  typeof value === "string" && (DEFAULT_SECTION_ORDER as string[]).includes(value);

/**
 * Cleans a stored or submitted order: drops unknown and repeated keys, then
 * appends any sections it's missing (e.g. ones added in a later version).
 */
export function normalizeSectionOrder(input: unknown): SortableSectionKey[] {
  const given = Array.isArray(input) ? input.filter(isSortableKey) : [];
  const unique = [...new Set(given)];
  return [...unique, ...DEFAULT_SECTION_ORDER.filter((key) => !unique.includes(key))];
}

export interface NavSection {
  id: string;
  label: string;
}

const navEntry = (key: FinanceSectionKey): NavSection => ({
  id: FINANCE_SECTIONS[key].id,
  label: NAV_SHORT_TITLES[key] ?? FINANCE_SECTIONS[key].title,
});

/** Nav entries in the user's order, with the outlook first when it's showing. */
export function navSections(order: SortableSectionKey[], includeOutlook: boolean): NavSection[] {
  const keys: FinanceSectionKey[] = includeOutlook ? ["outlook", ...order] : order;
  return keys.map(navEntry);
}
