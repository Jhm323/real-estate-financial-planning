import "./Ledger.css";

interface MoneyInputProps {
  name: string;
  label: string;
  defaultValue?: number;
}

export function MoneyInput({ name, label, defaultValue }: MoneyInputProps) {
  return (
    <input
      className="ledger__input"
      type="number"
      name={name}
      aria-label={label}
      min={0}
      step={0.01}
      required
      defaultValue={defaultValue}
    />
  );
}
