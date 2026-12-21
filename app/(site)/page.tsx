import { EventsSection } from "@/components/events-section";
import { FusionSection } from "@/components/fusion-section";
import { Hero } from "@/components/hero";
import { House } from "@/components/house";
import { OfferSection } from "@/components/offer-section";
import { PageReady } from "@/components/page-ready";
import { QuoteSection } from "@/components/quote-section";
import { Ticker } from "@/components/ticker";

export default function HomePage() {
  return (
    <main id="top">
      <Hero />
      <OfferSection />
      <QuoteSection />
      <EventsSection />
      <Ticker />
      <House />
      <FusionSection />
      <PageReady />
    </main>
  );
}
