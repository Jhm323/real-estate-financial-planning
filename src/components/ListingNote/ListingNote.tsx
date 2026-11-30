import { saveNoteAction } from "@/app/actions";
import { NOTE_MAX_LENGTH } from "@/lib/listings/notes";
import "./ListingNote.css";

interface ListingNoteProps {
  addressKey: string;
  note?: string;
}

export function ListingNote({ addressKey, note }: ListingNoteProps) {
  return (
    <div className="listing-note">
      {note && <p className="listing-note__text">{note}</p>}
      <details className="listing-note__editor">
        <summary className="listing-note__toggle">{note ? "Edit note" : "Add a note"}</summary>
        {/* Keyed by the saved note so the textarea resets to it after each save. */}
        <form key={note ?? ""} className="listing-note__form" action={saveNoteAction}>
          <input type="hidden" name="addressKey" defaultValue={addressKey} />
          <textarea
            className="listing-note__input"
            name="note"
            rows={3}
            maxLength={NOTE_MAX_LENGTH}
            defaultValue={note}
            aria-label="Note"
            placeholder="What stood out? Questions for the agent?"
          />
          <button className="listing-note__save" type="submit">
            Save note
          </button>
        </form>
      </details>
    </div>
  );
}
