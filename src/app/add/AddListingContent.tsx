import { AddListingForm } from "@/components/AddListingForm/AddListingForm";
import { UrlStep } from "@/components/AddListingForm/UrlStep";
import { parseListingUrl } from "@/lib/listings/listingUrl";

interface AddListingContentProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export async function AddListingContent({ searchParams }: AddListingContentProps) {
  const params = await searchParams;
  const url = first(params.url)?.slice(0, 2000);
  const manual = first(params.manual) === "1";
  const parsed = url ? parseListingUrl(url) : undefined;
  const showDetails = Boolean(parsed) || manual;

  return (
    <>
      <UrlStep url={url} invalid={Boolean(url) && !parsed} />
      {showDetails && (
        <section className="add-page__details">
          {parsed && !parsed.zip && (
            <p className="add-page__hint">Couldn&apos;t read everything from that link. Fill in what&apos;s missing.</p>
          )}
          {/* Keyed by the link so pasting a new one resets the prefilled fields. */}
          <AddListingForm key={parsed?.url ?? "manual"} prefill={parsed} />
        </section>
      )}
    </>
  );
}
