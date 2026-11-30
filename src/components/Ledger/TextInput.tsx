import "./Ledger.css";

interface TextInputProps {
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
}

export function TextInput({ name, label, defaultValue, required }: TextInputProps) {
  return (
    <input
      className="ledger__input"
      type="text"
      name={name}
      aria-label={label}
      maxLength={required ? 120 : 500}
      required={required}
      defaultValue={defaultValue}
    />
  );
}
