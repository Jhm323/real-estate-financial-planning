import "./Ledger.css";

interface LedgerActionsProps {
  /** Omit for the add-new row. */
  deleteAction?: (formData: FormData) => Promise<void>;
}

export function LedgerActions({ deleteAction }: LedgerActionsProps) {
  return (
    <div className="ledger__actions">
      <button className="ledger__button ledger__button--primary" type="submit">
        {deleteAction ? "Save" : "Add"}
      </button>
      {deleteAction && (
        <button className="ledger__button ledger__button--danger" type="submit" formAction={deleteAction} formNoValidate>
          Delete
        </button>
      )}
    </div>
  );
}
