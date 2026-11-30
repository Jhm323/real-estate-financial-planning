import { BucketBreakdown } from "@/components/BucketBreakdown/BucketBreakdown";
import { BudgetLedger } from "@/components/BudgetLedger/BudgetLedger";
import { FinanceSummary } from "@/components/FinanceSummary/FinanceSummary";
import { HomeOutlookSection } from "@/components/HomeOutlook/HomeOutlookSection";
import { IncomeLedger } from "@/components/IncomeLedger/IncomeLedger";
import { SettingsForm } from "@/components/SettingsForm/SettingsForm";
import { SortableSections } from "@/components/SortableSections/SortableSections";
import { getFinancesData } from "@/lib/budget/financesData";
import { getHomeOutlookData } from "@/lib/finance/homeOutlookData";
import { parseOutlookParams } from "@/lib/finance/outlookParams";
import { saveBudgetSettingsAction, saveMortgageAssumptionsAction } from "./actions";
import { FinancesSection } from "./FinancesSection";
import { budgetGoalFields, mortgageFields } from "./settingsFields";

interface FinancesDashboardProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function FinancesDashboard({ searchParams }: FinancesDashboardProps) {
  const { incomes, items, settings, profile, summary, sectionOrder } = await getFinancesData();
  const home = await getHomeOutlookData(parseOutlookParams(await searchParams), profile, summary);

  const outlook =
    home.status === "none" ? undefined : (
      <FinancesSection section="outlook">
        <HomeOutlookSection data={home} settings={settings} />
      </FinancesSection>
    );

  return (
    <SortableSections
      initialOrder={sectionOrder}
      outlook={outlook}
      sections={{
        overview: (
          <FinancesSection section="overview">
            <FinanceSummary summary={summary} settings={settings} />
          </FinancesSection>
        ),
        buckets: (
          <FinancesSection section="buckets">
            <BucketBreakdown buckets={summary.buckets} />
          </FinancesSection>
        ),
        income: (
          <FinancesSection section="income">
            <IncomeLedger incomes={incomes} summary={summary} />
          </FinancesSection>
        ),
        bills: (
          <FinancesSection section="bills">
            <BudgetLedger group="bills" label="Bills" items={items} />
          </FinancesSection>
        ),
        spending: (
          <FinancesSection section="spending">
            <BudgetLedger group="spending" label="Spending" items={items} />
          </FinancesSection>
        ),
        deductions: (
          <FinancesSection section="deductions">
            <BudgetLedger group="deductions" label="Payroll deductions" items={items} />
          </FinancesSection>
        ),
        goals: (
          <FinancesSection section="goals">
            <SettingsForm action={saveBudgetSettingsAction} fields={budgetGoalFields(settings)} />
          </FinancesSection>
        ),
        mortgage: (
          <FinancesSection section="mortgage">
            <SettingsForm action={saveMortgageAssumptionsAction} fields={mortgageFields(profile)} />
          </FinancesSection>
        ),
      }}
    />
  );
}
