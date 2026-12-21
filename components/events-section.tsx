import { BarFilm } from "@/components/bar-film";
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
      <div className="events-portfolio">
        <BarFilm />
        <EventCarousel />
      </div>
      <p className="ltext">
        Our team pours, serves, and runs the bar at the event. Add a custom
        package with fresh juice, homemade syrups, garnish, ice and cups, or
        rent a portable bar.
      </p>
      <div className="links">
        <NeedLink href="#book" need="Bartenders">
          Ask about bartenders
        </NeedLink>
        <NeedLink href="#book" need="Custom package">
          Ask about a custom package
        </NeedLink>
      </div>
    </section>
  );
}
