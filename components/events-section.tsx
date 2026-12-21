import { BarFilm } from "@/components/bar-film";
import { EventCarousel } from "@/components/event-carousel";
import { NeedLink } from "@/components/need-link";

export function EventsSection() {
  return (
    <section className="events w-bar wine-frame" id="events" data-world="bar" data-reveal aria-labelledby="events-title">
      <span className="wine-diamond wine-diamond-top" aria-hidden="true" />
      <span className="wine-diamond wine-diamond-bottom" aria-hidden="true" />
      <h2 className="events-h reveal" id="events-title" style={{ ["--d" as string]: "0s" }}>
        <span className="by">PartyTenders</span>
        Events
      </h2>
      <div className="events-portfolio">
        <div className="reveal-mask reveal" style={{ ["--d" as string]: "0.08s" }}>
          <BarFilm />
        </div>
        <div className="reveal-mask reveal" style={{ ["--d" as string]: "0.14s" }}>
          <EventCarousel />
        </div>
      </div>
      <p className="ltext reveal" style={{ ["--d" as string]: "0.18s" }}>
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
