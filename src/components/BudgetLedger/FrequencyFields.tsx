import { FREQUENCY_UNITS, type FrequencyUnit } from "@/lib/budget/types";

interface FrequencyFieldsProps {
  everyCount?: number;
  everyUnit?: FrequencyUnit;
}

export function FrequencyFields({ everyCount = 1, everyUnit = "month" }: FrequencyFieldsProps) {
  return (
    <div className="ledger__frequency">
      <input
        className="ledger__input"
        type="number"
        name="everyCount"
        aria-label="Every how many"
        min={1}
        max={104}
        step={1}
        required
        defaultValue={everyCount}
      />
      <select className="ledger__input" name="everyUnit" aria-label="Period" defaultValue={everyUnit}>
        {FREQUENCY_UNITS.map((unit) => (
          <option key={unit} value={unit}>
            {unit}
          </option>
        ))}
      </select>
    </div>
  );
}
