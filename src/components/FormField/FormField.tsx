import "./FormField.css";

interface FormFieldProps {
  name: string;
  label: string;
  defaultValue?: string | number;
  error?: string;
  /** Short help under the input, e.g. the value from the listing emails. */
  hint?: string;
  type?: "text" | "number" | "url";
  required?: boolean;
  placeholder?: string;
  step?: number;
  /** Browser-side check; the server validates again regardless. */
  pattern?: string;
  title?: string;
}

export function FormField({
  name,
  label,
  defaultValue,
  error,
  hint,
  type = "text",
  required,
  placeholder,
  step,
  pattern,
  title,
}: FormFieldProps) {
  const errorId = `${name}-error`;
  return (
    <label className="form-field">
      <span className="form-field__label">
        {label}
        {required && " *"}
      </span>
      <input
        className={error ? "form-field__input form-field__input--invalid" : "form-field__input"}
        name={name}
        type={type}
        min={type === "number" ? 0 : undefined}
        step={step}
        required={required}
        placeholder={placeholder}
        pattern={pattern}
        title={title}
        defaultValue={defaultValue}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {hint && !error && <span className="form-field__hint">{hint}</span>}
      {error && (
        <span id={errorId} className="form-field__error">
          {error}
        </span>
      )}
    </label>
  );
}
