import { EventCarousel } from "@/components/event-carousel";
import { NeedLink } from "@/components/need-link";

export function EventsSection() {
  return (
    <section className="events w-bar wine-frame" id="events" data-world="bar" aria-labelledby="events-title">
      <span className="wine-diamond wine-diamond-top" aria-hidden="true" />
      <span className="wine-diamond wine-diamond-bottom" aria-hidden="true" />
      <h2 className="events-h" id="events-title">
        <span className="by">PartyTenders</span>
        Events
      </h2>
      <EventCarousel />
      <p className="ltext">
        Bartenders, wait staff and catering, at the party. Add a custom package
        with fresh juice, homemade syrups, garnish, ice and cups, or rent a
        portable bar.
      </p>
      <div className="links">
        <NeedLink href="#quote" need="Bartenders">
          Ask about bartenders
        </NeedLink>
        <NeedLink href="#quote" need="Custom package">
          Ask about a custom package
        </NeedLink>
      </div>
    </section>
  );
}
