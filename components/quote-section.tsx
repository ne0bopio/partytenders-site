import { QuoteForm } from "@/components/quote-form";

export function QuoteSection() {
  return (
    <section className="quote w-cream" id="quote" data-world="cream">
      <h2 className="quote-h">Tell us about the party</h2>
      <p className="quote-sub">
        Pick what you need and where. We&apos;ll come back with a quote.
      </p>
      <QuoteForm />
    </section>
  );
}
