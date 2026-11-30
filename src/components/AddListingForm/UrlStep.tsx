import Form from "next/form";
import Link from "next/link";
import "./AddListingForm.css";

interface UrlStepProps {
  url?: string;
  invalid: boolean;
}

/** Step 1: paste a link. A GET form, so the page re-renders with ?url= and the parsed details. */
export function UrlStep({ url, invalid }: UrlStepProps) {
  return (
    <Form action="/add" className="add-listing__url-form">
      <div className="add-listing__url-row">
        <input
          className={invalid ? "add-listing__input add-listing__input--invalid" : "add-listing__input"}
          type="url"
          name="url"
          required
          defaultValue={url}
          placeholder="Paste a Zillow, Redfin, Realtor.com or Homes.com link"
          aria-label="Listing link"
        />
        <button className="add-listing__submit" type="submit">
          Next
        </button>
      </div>
      {invalid && <p className="add-listing__error">That doesn&apos;t look like a web link.</p>}
      <Link className="add-listing__label" href="/add?manual=1">
        No link? Enter the details yourself
      </Link>
    </Form>
  );
}
