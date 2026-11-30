import Form from "next/form";
import "./HomeOutlook.css";

interface PriceFormProps {
  addressKey: string;
  price?: number;
}

/** GET form: changing the price just updates ?price= so the outlook re-renders. */
export function PriceForm({ addressKey, price }: PriceFormProps) {
  return (
    <Form action="/finances" className="home-outlook__price-form">
      <input type="hidden" name="home" defaultValue={addressKey} />
      <label className="home-outlook__price-label">
        <span>Price or offer</span>
        <input
          className="home-outlook__price-input"
          type="number"
          name="price"
          // step 1 so any price is valid; a larger step counts from min and lands on odd values.
          min={1}
          step={1}
          required
          defaultValue={price}
        />
      </label>
      <button className="home-outlook__button" type="submit">
        Recalculate
      </button>
    </Form>
  );
}
