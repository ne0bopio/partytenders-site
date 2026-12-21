import { BehindSection } from "@/components/behind-section";
import { EventsSection } from "@/components/events-section";
import { FusionSection } from "@/components/fusion-section";
import { Hero } from "@/components/hero";
import { House } from "@/components/house";
import { OfferSection } from "@/components/offer-section";
import { PageReady } from "@/components/page-ready";
import { ProofSection } from "@/components/proof-section";
import { QuoteSection } from "@/components/quote-section";
import { Ticker } from "@/components/ticker";

export default function HomePage() {
  return (
    <main id="top">
      <Hero />
      <OfferSection />
      <QuoteSection />
      <Ticker />
      <House />
      <BehindSection />
      <EventsSection />
      <ProofSection />
      <FusionSection />
      <PageReady />
    </main>
  );
}
