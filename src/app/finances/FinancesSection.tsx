import type { ReactNode } from "react";
import { DragHandle } from "@/components/SortableSections/DragHandle";
import {
  FINANCE_SECTIONS,
  type FinanceSectionInfo,
  type FinanceSectionKey,
  type SortableSectionKey,
} from "@/lib/layout/financeSections";
import "./finances-section.css";

interface FinancesSectionProps {
  section: FinanceSectionKey;
  children: ReactNode;
}

const isSortable = (key: FinanceSectionKey): key is SortableSectionKey => key !== "outlook";

/** Collapsible section. Native <details>, so it works without JavaScript. */
export function FinancesSection({ section, children }: FinancesSectionProps) {
  const { id, title, note }: FinanceSectionInfo = FINANCE_SECTIONS[section];

  return (
    <details className="finances-section" id={id} open>
      <summary className="finances-section__summary">
        {isSortable(section) && <DragHandle section={section} title={title} />}
        <h2 className="finances-section__title">{title}</h2>
      </summary>
      <div className="finances-section__body">
        {note && <p className="finances-section__note">{note}</p>}
        {children}
      </div>
    </details>
  );
}
