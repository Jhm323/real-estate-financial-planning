import "./SettingsForm.css";

export interface SettingsField {
  name: string;
  label: string;
  value: number;
  step?: number;
  max?: number;
}

interface SettingsFormProps {
  action: (formData: FormData) => Promise<void>;
  fields: SettingsField[];
  note?: string;
}

export function SettingsForm({ action, fields, note }: SettingsFormProps) {
  return (
    <form className="settings-form" action={action}>
      {note && <p className="settings-form__note">{note}</p>}
      <div className="settings-form__fields">
        {fields.map((field) => (
          <label key={field.name} className="settings-form__field">
            <span className="settings-form__label">{field.label}</span>
            <input
              className="settings-form__input"
              type="number"
              name={field.name}
              min={0}
              max={field.max}
              step={field.step ?? 0.01}
              required
              defaultValue={field.value}
            />
          </label>
        ))}
      </div>
      <button className="settings-form__button" type="submit">
        Save
      </button>
    </form>
  );
}
