import type { BudgetSettings } from "@/lib/budget/types";
import type { HomeOutlookData } from "@/lib/finance/homeOutlookData";
import { HomeOutlookPanel } from "./HomeOutlookPanel";
import "./HomeOutlook.css";

interface HomeOutlookSectionProps {
  data: HomeOutlookData;
  settings: BudgetSettings;
}

export function HomeOutlookSection({ data, settings }: HomeOutlookSectionProps) {
  if (data.status === "missing") {
    return <p className="home-outlook__note">That listing wasn&apos;t found. It may have been removed.</p>;
  }
  if (data.status !== "ready") return null;
  return <HomeOutlookPanel listing={data.listing} outlook={data.outlook} settings={settings} />;
}
